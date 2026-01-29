describe("Accessibility (axe)", () => {
  beforeEach(() => {
    cy.visit("/");
    cy.wait(600); // match your async mock load
    cy.injectAxe();
  });

  it("logs and fails on a11y violations", () => {
    cy.checkA11y(undefined, undefined, (violations) => {
      cy.task(
        "log",
        violations
          .map(
            (v) =>
              `${v.id}: ${v.help}\n` +
              v.nodes.map((n) => `  - ${n.target.join(", ")}`).join("\n")
          )
          .join("\n\n")
      );
    });
  });
});