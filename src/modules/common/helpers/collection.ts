import {
  cloneDeep,
  filter,
  get,
  has,
  isArray,
  isNil,
  map,
  omitBy,
  reduce,
  set,
  unset,
} from 'lodash';
import { PathsOf } from '@common/types/paths-of.type';

/**
 * A generic collection class that allows various operations on the stored item.
 *
 * This class provides utility methods for manipulating objects, such as removing properties,
 * aliasing keys, mapping arrays, reducing arrays, filtering arrays, extracting specific keys,
 * and cleaning up null/undefined values. It uses Lodash for underlying operations to ensure
 * immutability and ease of use.
 *
 * @template T - The type of the object stored in the collection.
 *
 * @example
 * const item = {
 *   id: 1,
 *   name: 'John',
 *   details: {
 *     age: 30,
 *     address: '123 Street'
 *   },
 *   roles: [{ role: 'Admin' }, { role: 'User' }]
 * };
 *
 * const collection = collect(item); // collect is a helper function to create a new Collection instance.
 *
 * // Remove 'details.age'
 * collection.without(['details.age']);
 *
 * // Alias 'details.address' to 'location'
 * collection.alias('details.address', 'location'); // This will only rename `address` to `location` and not the parent key.
 *
 * // Apply a transformation to the 'roles' array
 * collection.map('roles', role => ({ ...role, active: true }));
 *
 * // Reduce the roles to a comma-separated string
 * collection.reduce('roles', (acc, role) => `${acc},${role.role}`, '');
 *
 * // Filter the roles array to only include Admin roles
 * collection.filter('roles', role => role.role === 'Admin');
 *
 * // Take only the 'id' and 'details' keys
 * collection.take(['id', 'details']);
 *
 * // Remove null and undefined values
 * const cleanedItem = collection.fold();
 */
export class Collection<T extends object> {
  private item: T;

  private constructor(item: T) {
    this.item = item;
  }

  static from<T extends object>(item: T) {
    return new Collection(item);
  }

  /**
   * Removes the specified keys from the current item.
   *
   * This method updates the internal `item` property by omitting the specified keys
   * and returns the instance for method chaining. Supports nested key removal using
   * dot notation (e.g., `"parentKey.childKey"`).
   *
   * @template T - The type of the item being processed.
   * @param {PathsOf<T, true>[]} keys - An array of keys to be removed. Supports dot notation
   * for nested key paths. If a key is invalid or not a string, a warning is logged and
   * the key is skipped.
   * @returns {this} - The current instance for method chaining.
   *
   * @example
   * // Removing a top-level key
   * instance.without(['key1']);
   *
   * @example
   * // Removing a nested key
   * instance.without(['parentKey.childKey']);
   *
   * @example
   * // Removing keys from an array of objects
   * instance.without(['arrayKey.childKey']);
   */
  without(keys: PathsOf<T, true>[]): this {
    const result = cloneDeep(this.item);

    keys.forEach((key) => {
      if (typeof key !== 'string') {
        console.warn(`Invalid key passed: ${key}. Skipping.`);

        return;
      }

      if (key.includes('.')) {
        const [parentKey, childKey] = key.split('.');

        if (Array.isArray(result[parentKey])) {
          result[parentKey] = result[parentKey].map((item) => {
            unset(item, childKey);

            return item;
          });
        } else {
          unset(result[parentKey], childKey);
        }
      } else {
        unset(result, key);
      }
    });

    this.item = result as T;

    return this;
  }

  /**
   * NOTE: This method should be used at the end of method chaining.
   * If used in the middle of method chaining, it will cause typescript errors as it changes key names
   * Therefore the PathsOf<T> type will complain.
   *
   * Renames a key in the current item, effectively moving its value to a new key.
   *
   * This method creates a deep copy of the internal `item`, and then moves the value
   * of the specified `from` key to a new `to` key. If the `from` key is a nested key
   * (e.g., `"parentKey.childKey"`), the method handles it by using dot notation
   * and applies the alias to the nested key. The original key is removed after the aliasing.
   *
   * @template T - The type of the item being processed.
   * @param {PathsOf<T, true>} from - The original key to be renamed. Can be a nested key using dot notation.
   * @param {string} to - The new key to which the value will be moved.
   * @returns {this} - The current instance for method chaining.
   *
   * @example
   * // Renaming a top-level key
   * instance.alias('oldKey', 'newKey');
   *
   * @example
   * // Renaming a nested key
   * instance.alias('parentKey.childKey', 'newChildKey');
   */
  alias(from: PathsOf<T, true>, to: string): this {
    const result = cloneDeep(this.item);

    if (typeof from !== 'string') {
      console.warn(`Invalid key passed: ${from}. Skipping.`);

      return;
    }

    if (from.includes('.')) {
      const [parentKey, childKey] = from.split('.');

      if (Array.isArray(result[parentKey])) {
        result[parentKey] = result[parentKey].map((item) => {
          set(item, to, get(item, childKey));
          unset(item, childKey);

          return item;
        });
      } else {
        set(result[parentKey], to, get(result[parentKey], childKey));
        unset(result[parentKey], childKey);
      }
    } else {
      set(result, to, get(result, from));
      unset(result, from);
    }

    this.item = result as T;

    return this;
  }

  /**
   * Applies a transformation function to the value of the specified key in the current item.
   *
   * This method creates a deep copy of the internal `item`, retrieves the value of the specified key,
   * applies the provided `mapper` function to transform the value, and updates the key with the transformed value.
   *
   * @template T - The type of the item being processed.
   * @param {PathsOf<T, true>} key - The key whose value will be transformed. Must be a top-level key and not a nested key.
   * @param {(v: any) => any} mapper - A function that takes the current value of the key and returns the transformed value.
   * @returns {this} - The current instance for method chaining.
   *
   * @example
   * // Applying a transformation to a key
   * instance.map('keyName', value => value.toUpperCase());
   *
   * @example
   * // Incrementing a numeric value of a key
   * instance.map('numericKey', value => value + 1);
   */
  map(key: PathsOf<T, true>, mapper: (v: any) => any) {
    const result = cloneDeep(this.item);

    if (typeof key !== 'string' || key.includes('.')) {
      console.warn(`Invalid key passed: ${key}. Skipping.`);

      return;
    }

    set(result, key, map(get(result, key), mapper));

    this.item = result as T;

    return this;
  }

  /**
   * Reduces the value of the specified key in the current item using a reducer function.
   *
   * This method creates a deep copy of the internal `item`, retrieves the value of the specified key,
   * applies the provided `reducer` function to accumulate a single result, and updates the key with the reduced value.
   *
   * @template T - The type of the item being processed.
   * @param {PathsOf<T, true>} key - The key whose value will be reduced. Must be a top-level key and not a nested key.
   * @param {(acc: any, v: any) => any} reducer - A function that takes an accumulator and the current value,
   * and returns the updated accumulator.
   * @param {any} initialValue - The initial value for the accumulator used in the reduction process.
   * @returns {this} - The current instance for method chaining.
   *
   * @example
   * // Summing up an array of numbers in a key
   * instance.reduce('numbersKey', (acc, value) => acc + value, 0);
   *
   * @example
   * // Concatenating strings in an array stored in a key
   * instance.reduce('stringsKey', (acc, value) => acc + value, '');
   */
  reduce(
    key: PathsOf<T, true>,
    reducer: (acc: any, v: any) => any,
    initialValue: any,
  ) {
    const result = cloneDeep(this.item);

    if (typeof key !== 'string' || key.includes('.')) {
      console.warn(`Invalid key passed: ${key}. Skipping.`);

      return;
    }

    set(result, key, reduce(get(result, key), reducer, initialValue));

    this.item = result as T;

    return this;
  }

  /**
   * Filters the value of the specified key in the current item using a predicate function.
   *
   * This method creates a deep copy of the internal `item`, retrieves the value of the specified key,
   * applies the provided `predicate` function to filter the values, and updates the key with the filtered result.
   *
   * @template T - The type of the item being processed.
   * @param {PathsOf<T, true>} key - The key whose value will be filtered. Must be a top-level key and not a nested key.
   * @param {(v: any) => boolean} predicate - A function that takes a value and returns `true` to include the value in the filtered result or `false` to exclude it.
   * @returns {this} - The current instance for method chaining.
   *
   * @example
   * // Filtering an array of numbers to keep only even values
   * instance.filter('numbersKey', value => value % 2 === 0);
   *
   * @example
   * // Filtering an array of objects to include only active items
   * instance.filter('itemsKey', item => item.active);
   */
  filter(key: PathsOf<T, true>, predicate: (v: any) => boolean) {
    const result = cloneDeep(this.item);

    if (typeof key !== 'string' || key.includes('.')) {
      console.warn(`Invalid key passed: ${key}. Skipping.`);

      return;
    }

    set(result, key, filter(get(result, key), predicate));

    this.item = result as T;

    return this;
  }

  /**
   * Extracts specific keys from the current item and updates the item to only include those keys.
   *
   * This method creates a new object with only the specified keys and their associated values from the internal `item`.
   * It supports nested keys using dot notation and can handle keys within arrays of objects.
   *
   * @template T - The type of the item being processed.
   * @param {PathsOf<T, true>[]} keys - An array of keys to be included in the updated item. Supports dot notation for nested keys.
   * @returns {this} - The current instance for method chaining.
   *
   * @example
   * // Extracting top-level keys
   * instance.take(['key1', 'key2']);
   *
   * @example
   * // Extracting nested keys
   * instance.take(['parentKey.childKey', 'anotherKey']);
   *
   * @example
   * // Extracting keys within arrays of objects
   * instance.take(['arrayKey[0].nestedKey', 'arrayKey[1].nestedKey']);
   */
  take(keys: PathsOf<T, true>[]) {
    const updatedItem: Partial<T> = {};

    keys.forEach((key) => {
      if (typeof key !== 'string') {
        console.warn(`Invalid key passed: ${key}. Skipping.`);

        return;
      }

      if (has(this.item, key)) {
        set(updatedItem, key, get(this.item, key));

        return;
      }

      const [mainKey, ...subKeys] = key.split('.');

      const subKey = subKeys.join('.');

      if (!this.item.hasOwnProperty(mainKey)) {
        console.warn(`Key not found in the object: ${mainKey}. Skipping.`);

        return;
      }

      if (isArray(this.item[mainKey])) {
        this.item[mainKey].forEach((element, index) => {
          if (has(element, subKey)) {
            set(
              updatedItem,
              `${mainKey}[${index}].${subKey}`,
              get(element, subKey),
            );
          }
        });
      }
    });

    this.item = { ...updatedItem } as T;

    return this;
  }

  /**
   * Processes the current item based on the specified folding options.
   *
   * This method applies transformations to the internal `item` based on the provided
   * `FoldOptions`. Currently, it supports removing `null` or `undefined` values from the item.
   *
   * @template T - The type of the item being processed.
   * @returns {T} - The transformed item.
   *
   * @example
   * // Remove null or undefined values from the item
   * const result = instance.fold({ removeNulls: true });
   *
   * @example
   * // Keep the item as is (no transformations applied)
   * const result = instance.fold({ removeNulls: false });
   * @param removeNulls
   */
  fold(removeNulls = true): T {
    return removeNulls
      ? (omitBy({ ...this.item }, isNil) as T)
      : ({
          ...this.item,
        } as T);
  }
}
