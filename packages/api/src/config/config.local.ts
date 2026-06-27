import { MidwayConfig } from '@midwayjs/core';

export default (): MidwayConfig => {
  return {
    typeorm: {
      dataSource: {
        default: {
          // local 环境下打印 SQL
          logging: true,
        },
      },
    },
  };
};
