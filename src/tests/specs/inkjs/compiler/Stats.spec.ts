import { CompilerOptions, InkParser } from "../../../../compiler/Compiler";
import { GenerateStoryStats, Stats } from "../../../../compiler/Stats";
import { createCompiler, loadInkFile } from "../../common";

function getStats(inkSource: string): Stats {
  const compiler = createCompiler(inkSource, new CompilerOptions());
  compiler.Compile();
  const stats = compiler.GenerateStats();
  expect(stats).not.toBeNull();
  return stats!;
}

describe("Stat Generation", () => {
  it("basic word count", () => {
    const stats = getStats("this is an ink story.");
    expect(stats.words).toBe(5);
  });
  it("word count doesn't include divert or variable names", () => {
    const stats = getStats(
      "VAR MyVariable = 3\n->start\n=== start\nthis is an ink story.\n->END"
    );
    expect(stats.words).toBe(5);
  });
  it("count functions, knots, and stitches", () => {
    const stats = getStats(
      "->start\n=== function myFunc()\n~ return 0\n=== start\n= stitch\nHello world!"
    );
    expect(stats.functions).toBe(1);
    expect(stats.knots).toBe(2);
    expect(stats.stitches).toBe(1);
  });
  it("count diverts", () => {
    const stats = getStats("->go\n- (go)\n->next\n-(next)");
    expect(stats.diverts).toBe(2);
  });
  it("end counts as a divert", () => {
    const stats = getStats("->go\n- (go)\n->next\n-(next)\n->END");
    expect(stats.diverts).toBe(3);
  });
  it("count gathers", () => {
    const stats = getStats("->go\n- (go)\n->next\n-(next)");
    expect(stats.gathers).toBe(2);
  });
  it("counts nested native calls and list constructors as diverts", () => {
    const stats = getStats(
      "LIST items = (a), b\n{LIST_COUNT(LIST_ALL(items))}\n{items(1)}"
    );
    expect(stats.diverts).toBe(3);
  });
  it("counts each call and its divert target once", () => {
    const stats = getStats(
      "-> start\n=== start\n{TURNS_SINCE(-> start)}\n{READ_COUNT(-> start)}\n-> DONE"
    );
    expect(stats.diverts).toBe(6);
  });
  it("counts words and user calls inside built-in arguments", () => {
    const stats = getStats(
      '{INT("{f()} two words")}\n=== function f()\n~ return 1'
    );
    expect(stats.words).toBe(2);
    expect(stats.diverts).toBe(2);
  });
  it("matches the pre-export stats and inklecate's divert count for tests.ink", () => {
    const source = loadInkFile("tests", "inkjs");
    const stats = getStats(source);
    expect(stats.diverts).toBe(131);
    expect(stats).toEqual(
      GenerateStoryStats(new InkParser(source).ParseStory())
    );
  });
});
