import * as util from 'node:util';

export function dd(...args) {
  args.forEach((arg, index) => {
    console.log(
      `Arg ${index}`,
      util.inspect(arg, { colors: true, showHidden: false, depth: null }),
    );
  });
  process.exit(1);
}
