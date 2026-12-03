import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import { describe, expect, it } from "@effect/vitest";
import { vi } from "vite-plus/test";

const { showOpenDialog } = vi.hoisted(() => ({ showOpenDialog: vi.fn() }));
vi.mock("electron", () => ({ dialog: { showOpenDialog } }));

import { make } from "./ElectronDialog.ts";

describe("folder selection", () => {
  it.effect("returns every selected directory from the native picker", () =>
    Effect.gen(function* () {
      showOpenDialog.mockResolvedValue({ canceled: false, filePaths: ["/work/api", "/work/web"] });
      const selected = yield* make.pickFolders({
        owner: Option.none(),
        defaultPath: Option.some("/work"),
      });
      expect(selected).toEqual(["/work/api", "/work/web"]);
      expect(showOpenDialog).toHaveBeenLastCalledWith({
        properties: ["openDirectory", "createDirectory", "multiSelections"],
        defaultPath: "/work",
      });
    }),
  );

  it.effect("discards paths when the native picker is canceled", () =>
    Effect.gen(function* () {
      showOpenDialog.mockResolvedValue({ canceled: true, filePaths: ["/work/api", "/work/web"] });
      expect(
        yield* make.pickFolders({
          owner: Option.none(),
          defaultPath: Option.none(),
        }),
      ).toEqual([]);
    }),
  );

  it.effect("keeps workspace and clone destination pickers single-select", () =>
    Effect.gen(function* () {
      showOpenDialog.mockResolvedValue({ canceled: false, filePaths: ["/work/api"] });
      expect(
        yield* make.pickFolder({
          owner: Option.none(),
          defaultPath: Option.none(),
        }),
      ).toEqual(Option.some("/work/api"));
      expect(showOpenDialog).toHaveBeenLastCalledWith({
        properties: ["openDirectory", "createDirectory"],
      });
    }),
  );
});
