import { GenericContainer, Wait } from 'testcontainers';
import type { TestProject } from 'vitest/node';
import '../types/provided-context.type.js';

const STORAGE_PORT = 8333;
const ACCESS_KEY_ID = 'filegrove';
const SECRET_ACCESS_KEY = 'filegrove-secret';
const BUCKET = 'filegrove';

/**
 * Starts one SeaweedFS for the run. Set TEST_STORAGE_BUCKET and the other
 * TEST_STORAGE variables to run the same tests on Amazon S3. Use a bucket made
 * for this, because the tests leave files in it.
 */
export default async function setup(
  project: TestProject,
): Promise<(() => Promise<void>) | undefined> {
  const {
    TEST_STORAGE_BUCKET: bucket,
    TEST_STORAGE_REGION: region = 'us-east-1',
    TEST_STORAGE_ACCESS_KEY_ID: accessKeyId,
    TEST_STORAGE_SECRET_ACCESS_KEY: secretAccessKey,
  } = process.env;

  if (bucket && accessKeyId && secretAccessKey) {
    project.provide('storage', {
      bucket,
      region,
      accessKeyId,
      secretAccessKey,
    });

    return undefined;
  }

  const container = await new GenericContainer('chrislusf/seaweedfs:4.59')
    .withEnvironment({
      AWS_ACCESS_KEY_ID: ACCESS_KEY_ID,
      AWS_SECRET_ACCESS_KEY: SECRET_ACCESS_KEY,
      S3_BUCKET: BUCKET,
    })
    .withExposedPorts(STORAGE_PORT)
    // Listing the bucket fails until it exists, and then needs a key.
    .withWaitStrategy(
      Wait.forHttp(`/${BUCKET}`, STORAGE_PORT).forStatusCode(403),
    )
    .start();

  project.provide('storage', {
    endpoint: `http://${container.getHost()}:${container.getMappedPort(STORAGE_PORT).toString()}`,
    region,
    bucket: BUCKET,
    accessKeyId: ACCESS_KEY_ID,
    secretAccessKey: SECRET_ACCESS_KEY,
  });

  return async () => {
    await container.stop();
  };
}
