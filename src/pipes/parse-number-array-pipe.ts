import { ArgumentMetadata, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class ParseNumberArrayPipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    if (!value) {
      return undefined;
    }
    if (!Array.isArray(value)) {
      // return value as is in array if it's not an array
      return [parseInt(value, 10)];
    }
    return value.map((v) => parseInt(v, 10));
  }
}
