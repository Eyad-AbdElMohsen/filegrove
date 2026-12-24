import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { EnvironmentConfig } from './environment.config.js';

/** Stops the service at startup when a setting is missing or invalid. */
export function validateEnvironment(
  variables: Record<string, unknown>,
): EnvironmentConfig {
  const environment = plainToInstance(EnvironmentConfig, variables, {
    exposeDefaultValues: true,
  });

  // The message names the failing settings only, because values can be secrets.
  const problems = validateSync(environment).flatMap((error) =>
    Object.values(error.constraints ?? {}),
  );

  if (problems.length > 0) {
    throw new Error(`Invalid environment: ${problems.join(', ')}`);
  }

  return environment;
}
