import fs from "node:fs";
export function symbols() {
  const root = "assets/vectors/";
  const paths = {
    check: "M2 12Q2 7 6 11L9 15Q19 0 22 3Q23 5 19 8L11 20Q8 24 2 12Z",
    error:
      "M1 19L10 3Q12 -1 15 4L23 19Q24 23 19 22H4Q0 23 1 19Z M10 9L11 15H13L14 9Q12 6 10 9Z M10 18Q12 21 14 18Q12 15 10 18Z",
    info: "M1 12C1 -2 23 -4 23 11C23 26 0 28 1 12Z M10 6Q12 2 14 6Q12 10 10 6Z M10 10L9 19H13L15 10Z",
    location: "M12 23C-19 -5 41 -9 12 23Z M8 9C8 15 16 13 16 9C16 4 8 5 8 9Z",
    email:
      "M2 4Q11 2 21 4Q24 4 23 19Q19 22 2 20Q0 19 2 4Z M5 6L12 12L19 6Z M4 9V17H20V9L12 15Z",
    instagram:
      "M8 1H16Q23 1 23 8V16Q23 23 16 23H8Q1 23 1 16V8Q1 1 8 1Z M8 3Q3 3 3 8V16Q3 21 8 21H16Q21 21 21 16V8Q21 3 16 3Z M6 12A6 6 0 1 0 18 12A6 6 0 1 0 6 12 M8 12A4 4 0 1 0 16 12A4 4 0 1 0 8 12 M16 6A1.4 1.4 0 1 0 18.8 6A1.4 1.4 0 1 0 16 6",
    expand:
      "M3 1L10 2Q12 5 6 4L11 9L9 11L4 6Q5 13 1 10V3Z M21 23L14 22Q12 19 18 20L13 15L15 13L20 18Q19 11 23 14V21Z",
    collapse:
      "M10 11H3Q0 8 6 8L1 3L3 1L8 6Q7 0 11 3Z M14 13H21Q24 16 18 16L23 21L21 23L16 18Q17 24 13 21Z",
    loading:
      "M2 13C2 -1 19 -4 22 9Q23 14 18 11C12 -5 0 16 11 19Q16 23 10 23Q2 22 2 13Z",
    divider: "M0 12Q9 9 24 12Q5 13 0 15Z",
    grid: "M2 2H10V10H1ZM14 2H22V10H14ZM2 14H10V22H2ZM14 14H23V22H14Z",
    list: "M1 4L23 3V6H1ZM1 11H23V14H1ZM1 18H23V21H1Z",
  };
  for (const [key, path] of Object.entries(paths))
    fs.writeFileSync(
      root + key + ".svg",
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="' +
        path +
        '"/></svg>',
    );
  const read = (name: string) => fs.readFileSync(root + name + ".svg", "utf8");
  const combine = (key: string, items: [string, number, number, number][]) =>
    fs.writeFileSync(
      root + key + ".svg",
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 160" fill="currentColor">' +
        items
          .map(([id, x, y, w]) =>
            read(id).replace(
              "<svg ",
              `<svg x="${x}" y="${y}" width="${w}" height="160" preserveAspectRatio="xMinYMin meet" `,
            ),
          )
          .join("") +
        "</svg>",
    );
  combine("selected-work", [
    ["selected", 0, 25, 215],
    ["work", 212, 40, 185],
  ]);
  combine("404", [
    ["digit-4", 3, 2, 120],
    ["digit-0", 120, 10, 129],
    ["digit-4", 247, 0, 122],
  ]);

  combine("about-me", [
    ["about", 0, 25, 260],
    ["me", 258, 20, 136],
  ]);
}
