declare const __ARCHPULL_THEMES__: Record<string, unknown> | undefined;

export async function loadThemeFile<T>(name: string): Promise<T> {
  if (typeof __ARCHPULL_THEMES__ !== "undefined") {
    const theme = __ARCHPULL_THEMES__[name];
    if (!theme) throw new Error("Tema ausente");
    return theme as T;
  }
  const response = await fetch(
    import.meta.env.BASE_URL + "themes/" + name + ".json",
  );
  if (!response.ok) throw new Error("Tema indisponível");
  return response.json() as Promise<T>;
}
