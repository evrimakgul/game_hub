type RollTerm = {
  count: number;
  sides: number;
  rolls: number[];
  subtotal: number;
};

export type RollBreakdown = {
  formula: string;
  terms: RollTerm[];
  modifier: number;
  total: number;
};

export function parseAndRoll(formula: string): RollBreakdown {
  const normalized = formula.replace(/\s+/g, "").toLowerCase();
  const regex = /^(\d*)d(\d+)(([+-]\d+)*)$/;
  const match = normalized.match(regex);

  if (!match) {
    throw new Error("Invalid roll formula. Use NdX+M, e.g. 2d20+5.");
  }

  const count = Number(match[1] || "1");
  const sides = Number(match[2]);
  const modifierPart = match[3] || "";

  if (count < 1 || count > 100 || sides < 2 || sides > 1000) {
    throw new Error("Dice bounds exceeded.");
  }

  const modifier = (modifierPart.match(/[+-]\d+/g) || []).reduce(
    (sum, part) => sum + Number(part),
    0
  );

  const rolls: number[] = [];
  for (let i = 0; i < count; i += 1) {
    rolls.push(1 + Math.floor(Math.random() * sides));
  }

  const subtotal = rolls.reduce((sum, value) => sum + value, 0);
  const total = subtotal + modifier;

  return {
    formula: normalized,
    terms: [{ count, sides, rolls, subtotal }],
    modifier,
    total
  };
}

export function formatBreakdown(breakdown: RollBreakdown): string {
  const term = breakdown.terms[0];
  const mod = breakdown.modifier === 0 ? "" : ` ${breakdown.modifier > 0 ? "+" : "-"} ${Math.abs(breakdown.modifier)}`;
  return `rolled ${breakdown.formula}: [${term.rolls.join(", ")}]${mod} = **${breakdown.total}**`;
}
