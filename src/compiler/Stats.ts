import { Choice } from "./Parser/ParsedHierarchy/Choice";
import { Divert } from "./Parser/ParsedHierarchy/Divert/Divert";
import { FunctionCall } from "./Parser/ParsedHierarchy/FunctionCall";
import { Gather } from "./Parser/ParsedHierarchy/Gather/Gather";
import { Knot } from "./Parser/ParsedHierarchy/Knot";
import { ParsedObject } from "./Parser/ParsedHierarchy/Object";
import { Stitch } from "./Parser/ParsedHierarchy/Stitch";
import { Story } from "./Parser/ParsedHierarchy/Story";
import { Text } from "./Parser/ParsedHierarchy/Text";

export interface Stats {
  words: number;
  knots: number;
  stitches: number;
  functions: number;
  choices: number;
  gathers: number;
  diverts: number;
}

export function GenerateStoryStats(story: Story): Stats {
  const stats: Stats = {
    words: 0,
    knots: 0,
    functions: 0,
    stitches: 0,
    gathers: 0,
    diverts: -1, // Exclude the implicit DONE at the end of the story.
    choices: 0,
  };

  const pending: ParsedObject[] = [story];
  while (pending.length > 0) {
    const node = pending.pop()!;
    // inklecate counts before export, when the proxy divert is the call's
    // only child. Export can remove it or replace it with a count target.
    const obj = node instanceof FunctionCall ? node.proxyDivert : node;

    if (obj instanceof Text) {
      let wasWhiteSpace = true;
      for (const c of obj.text) {
        if (c == " " || c == "\t" || c == "\n" || c == "\r") {
          wasWhiteSpace = true;
        } else if (wasWhiteSpace) {
          stats.words++;
          wasWhiteSpace = false;
        }
      }
    } else if (obj instanceof Knot) {
      stats.knots++;
      if (obj.isFunction) {
        stats.functions++;
      }
    } else if (obj instanceof Stitch) {
      stats.stitches++;
    } else if (obj instanceof Choice) {
      stats.choices++;
    } else if (obj instanceof Gather && obj.debugMetadata != null) {
      stats.gathers++;
    } else if (obj instanceof Divert) {
      stats.diverts++;
    }

    for (const child of obj.content ?? []) {
      pending.push(child);
    }
  }

  return stats;
}
