type CommandPaletteModule = typeof import("@/components/CommandPalette");
let commandPalettePromise: Promise<CommandPaletteModule> | null = null;

/** Warm the CommandPalette JS chunk without mounting it. */
export function preloadCommandPalette(): Promise<CommandPaletteModule> {
  if (!commandPalettePromise) {
    commandPalettePromise = import("@/components/CommandPalette");
  }
  return commandPalettePromise;
}
