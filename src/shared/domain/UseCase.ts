
export interface UseCase<Request, Response> {
  execute(_request?: Request): Promise<Response>;
}
