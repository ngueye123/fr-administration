export class Association {
  constructor(
    public id: number,
    public idUsers: number[],
    public name: string,
  ) {}
}