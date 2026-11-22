export interface IUserQuery {
  isActive(userId: string): Promise<boolean>
}
