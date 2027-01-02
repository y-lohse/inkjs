import { CompilerOptions } from "../../../../compiler/CompilerOptions";
import { ErrorType } from "../../../../engine/Error";
import { createCompiler } from "../../common";

describe("Integer division by zero", () => {
  it.each(["0 / 0", "1 / 0", "-1 / 0", "(1 / 0) * 0"])(
    "reports a story error for %s",
    (expression) => {
      const story = createCompiler(
        `{${expression}}\n-> END`,
        new CompilerOptions()
      ).Compile();
      const onError = jest.fn();
      story.onError = onError;
      story.Continue();
      expect(onError).toHaveBeenCalledWith(
        expect.stringContaining("Integer division by zero"),
        ErrorType.Error
      );
      expect(story.canContinue).toBe(false);
    }
  );

  it("reports a dynamically supplied zero divisor", () => {
    const story = createCompiler(
      "VAR divisor = 2\n{9 / divisor}\n-> END",
      new CompilerOptions()
    ).Compile();
    story.variablesState["divisor"] = 0;
    expect(() => story.Continue()).toThrow("Integer division by zero");
  });

  it.each([
    ["5 / 2", "2"],
    ["-5 / 2", "-2"],
    ["5 / -2", "-2"],
    ["0 / 5", "0"],
    ["5.5 / 2", "2.75"],
    ["1.5 / 0", "Infinity"],
  ])("preserves %s", (expression, expected) => {
    const story = createCompiler(
      `{${expression}}\n-> END`,
      new CompilerOptions()
    ).Compile();
    expect(story.Continue()?.trim()).toBe(expected);
  });
});
