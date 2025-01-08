export interface Writer<ID, DTO> {
  create(dto: DTO): Promise<DTO>;
  update(dto: DTO, id: ID): Promise<DTO>;
  delete(id: ID): Promise<boolean>;
}
