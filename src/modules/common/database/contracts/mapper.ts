export abstract class Mapper<Entity extends object, DTO extends object> {
  /*
   *NOTE: In the future, if we have so many records being mapped.
   * We can introduce `exclude` and `include` options to filter out the fields that we don't want to map.
   * (Like branch to shop mapping. We don't need shop.branches when mapping inside branchMapper)
   */
  abstract entityToDto(entity: Entity): DTO;
  abstract dtoToEntity(dto: DTO): Partial<Entity>;
}
