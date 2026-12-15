export function addI32(left: number, right: number): number {
  return (left + right) | 0;
}

export function subtractI32(left: number, right: number): number {
  return (left - right) | 0;
}

export function multiplyI32(left: number, right: number): number {
  return Math.imul(left, right);
}

export function negateI32(value: number): number {
  return -value | 0;
}

export function compareI32(operator: '>' | '<' | '==', left: number, right: number): boolean {
  switch (operator) {
    case '>':
      return left > right;
    case '<':
      return left < right;
    case '==':
      return left === right;
  }
}
