import { applyDecorators, Type } from '@nestjs/common';
import {
  ApiExtraModels,
  ApiOkResponse,
  ApiCreatedResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { AppResponse } from '../data/dto/api-response.dto';

export function ApiAppResponse<TModel extends Type<unknown>>(options: {
  type: TModel | string;
  isArray?: boolean;
  isCreated?: boolean;
}) {
  const ResponseDecorator = options.isCreated
    ? ApiCreatedResponse
    : ApiOkResponse;
  const isTypeModel = typeof options.type === 'function';

  let dataSchema: Record<string, unknown>;
  if (options.isArray) {
    dataSchema = {
      type: 'array',
      items: isTypeModel
        ? { $ref: getSchemaPath(options.type) }
        : { type: typeof options.type === 'string' ? options.type : 'object' },
    };
  } else {
    dataSchema = isTypeModel
      ? { $ref: getSchemaPath(options.type) }
      : { type: typeof options.type === 'string' ? options.type : 'object' };
  }

  const extraModels = isTypeModel
    ? [AppResponse, options.type as Type<unknown>]
    : [AppResponse];

  return applyDecorators(
    ApiExtraModels(...extraModels),
    ResponseDecorator({
      schema: {
        allOf: [
          { $ref: getSchemaPath(AppResponse) },
          {
            properties: {
              data: dataSchema,
            },
          },
        ],
      },
    }),
  );
}
