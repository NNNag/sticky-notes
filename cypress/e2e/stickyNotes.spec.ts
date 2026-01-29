/// <reference types="cypress" />

describe("Sticky Notes App", () => {
  const TRASH_HEIGHT = 80;

  beforeEach(() => {
    cy.visit("/");
    cy.get(".create-btn").should("be.visible");
    cy.wait(600);
    cy.injectAxe();

    // Option A: let the async mockApi.loadNotes() (500ms) finish
    // so it doesn't overwrite notes created immediately after page load.
    cy.wait(600);
  });

  afterEach(() => {
    // Cleanup AFTER each test so persistence test works
    cy.clearLocalStorage();
  });

  // ---------------- POSITIVE TESTS ----------------

  it("creates a new note", () => {
    cy.get(".create-btn").click();
    cy.get(".note").should("have.length", 1);
  });

  it("edits note text", () => {
    cy.get(".create-btn").click();
    cy.get(".note textarea")
      .should("exist")
      .type("Hello World")
      .should("have.value", "Hello World");
  });

  it("changes note color", () => {
    cy.get(".create-btn").click();

    cy.get(".note").first().then(($note) => {
      const initialColor = window.getComputedStyle($note[0]).backgroundColor;

      // swatches are plain divs with inline 20x20 size
      cy.wrap($note)
        .find('div[style*="width: 20px"][style*="height: 20px"]')
        .then(($swatches) => {
          const swatch = [...$swatches].find(
            (el) => window.getComputedStyle(el).backgroundColor !== initialColor
          );

          expect(swatch, "found a different color swatch").to.exist;
          cy.wrap(swatch!).click({ force: true });
        });

      // Re-query note after React re-render
      cy.get(".note")
        .first()
        .should(($updated) => {
          const newColor = window.getComputedStyle($updated[0]).backgroundColor;
          expect(newColor, "background color changed").to.not.equal(initialColor);
        });
    });
  });

  it("drags note to a new position", () => {
    cy.get(".create-btn").click();

    cy.get(".note").first().as("note");

    cy.get("@note").then(($el) => {
      const startLeft = parseInt($el.css("left"), 10);
      const startTop = parseInt($el.css("top"), 10);

      // Start drag from top-left of the note (avoid textarea)
      cy.get("@note").trigger("mousedown", {
        which: 1,
        clientX: 90,
        clientY: 90,
        force: true,
      });

      // App listens on document for move/up
      cy.document().trigger("mousemove", {
        clientX: 320,
        clientY: 320,
        force: true,
      });
      cy.document().trigger("mouseup", { force: true });

      cy.get(".note")
        .first()
        .should(($moved) => {
          const left = parseInt($moved.css("left"), 10);
          const top = parseInt($moved.css("top"), 10);
          expect(left, "left moved").to.be.greaterThan(startLeft);
          expect(top, "top moved").to.be.greaterThan(startTop);
        });
    });
  });

  it("brings note to front when clicked", () => {
    cy.get(".create-btn").click();
    cy.get(".create-btn").click();

    cy.get(".note").should("have.length", 2);

    // Click the note container (not textarea)
    cy.get(".note").first().click("topLeft", { force: true });

    cy.get(".note")
      .first()
      .invoke("css", "z-index")
      .then((z1) => {
        cy.get(".note")
          .last()
          .invoke("css", "z-index")
          .then((z2) => {
            expect(Number(z1)).to.be.greaterThan(Number(z2));
          });
      });
  });

  it("deletes note when dragged into trash zone", () => {
  cy.get(".create-btn").click();

  cy.get(".note").should("have.length", 1);
  cy.get(".note").first().as("note");

  cy.window().then((win) => {
    const trashY = win.innerHeight - 5; // definitely inside trash zone

    cy.get("@note").trigger("mousedown", {
      which: 1,
      clientX: 150,
      clientY: 150,
      force: true,
    });

    // Fire move on document (app listens there), and go DEEP into trash area
    cy.document().trigger("mousemove", {
      clientX: 150,
      clientY: trashY,
      force: true,
    });

    // Give React a beat to process the move + isOverTrash state
    cy.wait(0);

    cy.document().trigger("mouseup", { force: true });
  });

  // Allow the state update/removal to render
  cy.get(".note", { timeout: 12000 }).should("have.length", 0);
});

  // ---------------- PERSISTENCE TEST ----------------

  it("persists notes after reload", () => {
    cy.get(".create-btn").click();
    cy.get(".note textarea").should("exist").type("Persisted Text");

    // wait until localStorage is actually updated before reloading
    cy.window()
      .its("localStorage")
      .invoke("getItem", "sticky_notes_app")
      .should("include", "Persisted Text");

    cy.reload();

    // Option A: wait for mockApi.loadNotes() again after reload
    cy.wait(600);

    cy.get(".note textarea", { timeout: 15000 })
      .should("exist")
      .and("have.value", "Persisted Text");
  });

  // ---------------- NEGATIVE TESTS ----------------

  it("does not move note outside viewport", () => {
    cy.get(".create-btn").click();

    cy.get(".note").first().as("note");

    cy.get("@note").trigger("mousedown", {
      which: 1,
      clientX: 50,
      clientY: 50,
      force: true,
    });

    cy.document().trigger("mousemove", {
      clientX: -500,
      clientY: -500,
      force: true,
    });

    cy.document().trigger("mouseup", { force: true });

    cy.get(".note")
      .first()
      .then(($el) => {
        const left = parseInt($el.css("left"), 10);
        const top = parseInt($el.css("top"), 10);
        expect(left).to.be.at.least(0);
        expect(top).to.be.at.least(0);
      });
  });

  it("handles very long text input without crashing", () => {
    cy.get(".create-btn").click();
    const longText = "A".repeat(5000);

    cy.get(".note textarea")
      .should("exist")
      .focus()
      .type(longText, { delay: 0 })
      .should("have.value", longText);
  });

  // ---------------- BOUNDARY TESTS ----------------

  it("creates note at default position", () => {
    cy.get(".create-btn").click();

    cy.get(".note").first().as("note");

    cy.get("@note").invoke("css", "left").should("match", /\d+px/);
    cy.get("@note").invoke("css", "top").should("match", /\d+px/);
  });

  it("does NOT delete note when released just above trash zone", () => {
    cy.get(".create-btn").click();

    cy.get(".note").first().as("note");

    cy.get("@note").trigger("mousedown", {
      which: 1,
      clientX: 100,
      clientY: 100,
      force: true,
    });

    cy.document().trigger("mousemove", {
      clientX: 100,
      clientY: window.innerHeight - TRASH_HEIGHT - 10,
      force: true,
    });

    cy.document().trigger("mouseup", { force: true });

    cy.get(".note").should("have.length", 1);
  });

  it("has no detectable a11y violations on load", () => {
  cy.injectAxe();

  cy.checkA11y(
  undefined,
  { includedImpacts: ["critical", "serious"] },
  (violations) => {
    cy.task(
      "log",
      violations.map((v) => `${v.id}: ${v.help}`).join("\n")
    );
  }
);
});
});