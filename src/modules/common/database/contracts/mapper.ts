export abstract class Mapper<Entity extends object, DTO extends object> {
  abstract entityToDto(entity: Entity): DTO;
  abstract dtoToEntity(dto: DTO): Partial<Entity>;
}
