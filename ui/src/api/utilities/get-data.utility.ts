/** Failed requests throw before this, so a missing body is a bug. */
export function getData<Data>({ data }: { data?: Data }): Data {
  if (data === undefined) {
    throw new Error('The answer has no body');
  }

  return data;
}
