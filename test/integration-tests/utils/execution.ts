"use strict";

import { spawn } from "child_process";
import fs = require("fs");
import path = require("path");

/**
 * Executes given shell command.
 */
async function exec (cmd: string): Promise<void> {
  console.debug(`\tRunning command: ${cmd}`);
  return new Promise((resolve, reject) => {
    spawn(cmd, { shell: true, stdio: "inherit" })
      .on("error", reject)
      .on("close", (code) => code === 0 ? resolve() : reject(new Error(`Command exited with code ${code}: ${cmd}`)));
  });
}

/**
 * Move item in folderName to created tempDir
 * @param {string} tempDir
 * @param {string} folderName
 */
async function createTempDir (tempDir, folderName) {
  await exec(`rm -rf ${tempDir}`);
  await exec(`mkdir -p ${tempDir} && cp -R test/integration-tests/${folderName}/. ${tempDir}`);
  await exec(`mkdir -p ${tempDir}/node_modules/.bin`);
  await exec(`ln -s $(pwd) ${tempDir}/node_modules/`);

  const frameworkDir = path.resolve("node_modules", "serverless");
  const bin = JSON.parse(fs.readFileSync(path.join(frameworkDir, "package.json"), "utf8")).bin.serverless;
  await exec(`ln -s ${frameworkDir} ${tempDir}/node_modules/`);
  await exec(`ln -s ${path.join(frameworkDir, bin)} ${tempDir}/node_modules/.bin/serverless`);
}

/**
 * Runs `sls deploy` for the given folder
 * @param tempDir
 * @returns {Promise<void>}
 */
function slsDeploy (tempDir) {
  return exec(`cd ${tempDir} && npx serverless deploy`);
}

/**
 * Runs `sls remove` for the given folder
 * @param tempDir
 * @returns {Promise<void>}
 */
function slsRemove (tempDir) {
  return exec(`cd ${tempDir} && npx serverless remove --verbose`);
}

export {
  createTempDir,
  exec,
  slsDeploy,
  slsRemove
};
