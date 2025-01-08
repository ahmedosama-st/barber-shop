/**
 * Represents a generic type for extracting paths of properties from an object type.
 * @template T - The object type for which paths of properties need to be extracted.
 * @template IncludeIntermediate - Flag to indicate whether to include intermediate paths.
 * @template Depth - Maximum depth until which paths should be extracted.
 * @type PathsOf
 * @typeparam T - The object type for which paths of properties need to be extracted.
 * @typeparam IncludeIntermediate - Flag to indicate whether to include intermediate paths.
 * @typeparam Depth - Maximum depth until which paths should be extracted.
 */
export type PathsOf<
  T,
  IncludeIntermediate extends boolean = false,
  Depth extends number = 2,
> = Depth extends 0
  ? never
  : CombineAll<PropertyNameMap<T, IncludeIntermediate, Depth>>;

/**
 * Represents a utility type that combines all properties of the given object type into a single union type.
 * @template T - The object type whose properties will be combined.
 */
type CombineAll<T> = T extends { [name in keyof T & string]: infer Type }
  ? Type
  : never;

/**
 * Represents a mapping of property names of a given object type T, with options to include intermediate levels and specify the depth of recursion.
 * @template T - The type of the object to map property names from.
 * @template IncludeIntermediate - A boolean value to indicate whether intermediate levels should be included in the mapping.
 * @template Depth - The depth of recursion to control the mapping.
 */
type PropertyNameMap<
  T,
  IncludeIntermediate extends boolean,
  Depth extends number,
> = {
  [name in keyof T & string]: T[name] extends Array<infer U>
    ?
        | SubPathsOfArray<name, U, IncludeIntermediate, Decrement<Depth>>
        | (IncludeIntermediate extends true ? name : never)
    : T[name] extends object
      ?
          | SubPathsOf<name, T[name], IncludeIntermediate, Decrement<Depth>>
          | (IncludeIntermediate extends true ? name : never)
      : name;
};

/**
 * Represents a type to generate sub-paths of a given object type.
 * @template key - The type of the key for the sub-paths.
 * @template T - The type of the object to generate sub-paths for.
 * @template IncludeIntermediate - Determines whether to include intermediate paths or not.
 * @template Depth - The depth limit for generating sub-paths.
 */
type SubPathsOf<
  key extends string,
  T,
  IncludeIntermediate extends boolean,
  Depth extends number,
> = `${string & key}.${string & PathsOf<T, IncludeIntermediate, Depth>}`;

/**
 * Represents a type that generates sub-paths for a given array with specified parameters.
 * @template key - The type of key for the sub-path.
 * @template U - The type of the array elements.
 * @template IncludeIntermediate - A boolean value indicating whether to include intermediate paths.
 * @template Depth - The depth of the sub-paths.
 */
type SubPathsOfArray<
  key extends string,
  U,
  IncludeIntermediate extends boolean,
  Depth extends number,
> = `${string & key}.${string & PathsOf<U, IncludeIntermediate, Depth>}`;

/**
 * Represents a type that decrements a numeric type by one.
 *
 * @template T - The numeric type to decrement.
 * @type Decrement<T extends number> = T extends 2 ? 1 : T extends 1 ? 0 : 0;
 */
type Decrement<T extends number> = T extends 2 ? 1 : T extends 1 ? 0 : 0;
