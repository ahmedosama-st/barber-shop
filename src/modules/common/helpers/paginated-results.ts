export class PaginatedResults<T> {
  private constructor(
    public readonly data: T[],
    public readonly count: number,
  ) {}

  static from<T>(data: T[], count: number = data.length): PaginatedResults<T> {
    return new PaginatedResults(data, count);
  }
  static empty<T>(): PaginatedResults<T> {
    return new PaginatedResults([], 0);
  }
  static fromSingleElement<T>(element: T): PaginatedResults<T> {
    return new PaginatedResults([element], 1);
  }
}
