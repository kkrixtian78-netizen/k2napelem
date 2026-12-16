declare module 'proj4' {
  interface Converter {
    forward(coord: [number, number], enforceAxis?: boolean): [number, number];
    inverse(coord: [number, number], enforceAxis?: boolean): [number, number];
  }

  interface Proj4Static {
    (from: string, to: string): Converter;
  }

  const proj4: Proj4Static;
  export default proj4;
}
