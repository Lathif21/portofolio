module.exports = {
  default: {
    requireModule: ['ts-node/register'],
    require: ['features/support/*.ts', 'features/steps/*.ts'],
    format: ['progress-bar', 'html:cucumber-report/index.html'],
  },
};
