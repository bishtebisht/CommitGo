import dotenv from 'dotenv';
import { analyzeStagedDiff } from './index.js';
import { ParseError } from './parser.js';

dotenv.config();

const SEPARATOR = '\n' + '='.repeat(72) + '\n';

const apiKey = process.env.GEMINI_API_KEY?.trim() ?? '';

if (!apiKey) {
  console.error('GEMINI_API_KEY is not set. Add it to your .env file before running tests.');
  process.exit(1);
}

const config = { apiKey };

const sampleDiffs = [
  {
    name: 'Documentation update',
    stagedDiff: `diff --git a/README.md b/README.md
index 3b18e51..9f4c2a1 100644
--- a/README.md
+++ b/README.md
@@ -1,6 +1,10 @@
 # CommitPilot X
 
-AI-powered commit assistant for VS Code.
+AI-powered pre-commit analysis for VS Code.
+
+## Features
+
+- Analyzes staged diffs before you commit
+- Suggests Conventional Commit messages
 `,
  },
  {
    name: 'Authentication feature',
    stagedDiff: `diff --git a/src/auth/login.ts b/src/auth/login.ts
new file mode 100644
index 0000000..a1b2c3d
--- /dev/null
+++ b/src/auth/login.ts
@@ -0,0 +1,18 @@
+import { verifyPassword } from './password.js';
+import { createSessionToken } from './session.js';
+
+export async function login(email: string, password: string): Promise<string> {
+  const user = await findUserByEmail(email);
+  if (!user) {
+    throw new Error('Invalid credentials');
+  }
+
+  const valid = await verifyPassword(password, user.passwordHash);
+  if (!valid) {
+    throw new Error('Invalid credentials');
+  }
+
+  return createSessionToken(user.id);
+}
diff --git a/src/auth/session.ts b/src/auth/session.ts
new file mode 100644
index 0000000..d4e5f6a
--- /dev/null
+++ b/src/auth/session.ts
@@ -0,0 +1,5 @@
+export function createSessionToken(userId: string): string {
+  return \`session-\${userId}-\${Date.now()}\`;
+}
`,
  },
  {
    name: 'Bug fix',
    stagedDiff: `diff --git a/src/utils/formatDate.ts b/src/utils/formatDate.ts
index 7c21f04..2b9d811 100644
--- a/src/utils/formatDate.ts
+++ b/src/utils/formatDate.ts
@@ -1,5 +1,9 @@
 export function formatDate(value: Date | null | undefined): string {
-  return value.toISOString().slice(0, 10);
+  if (!value) {
+    return '';
+  }
+
+  return value.toISOString().slice(0, 10);
 }
`,
  },
  {
    name: 'Database migration',
    stagedDiff: `diff --git a/migrations/20260725_add_user_roles.sql b/migrations/20260725_add_user_roles.sql
new file mode 100644
index 0000000..8e1f4b2
--- /dev/null
+++ b/migrations/20260725_add_user_roles.sql
@@ -0,0 +1,12 @@
+CREATE TABLE user_roles (
+  id SERIAL PRIMARY KEY,
+  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
+  role TEXT NOT NULL CHECK (role IN ('admin', 'member', 'viewer')),
+  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
+);
+
+CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
+
+INSERT INTO user_roles (user_id, role)
+SELECT id, 'member' FROM users;
`,
  },
  {
    name: 'Large refactor',
    stagedDiff: `diff --git a/src/services/userService.ts b/src/services/userService.ts
deleted file mode 100644
index 1111111..0000000
--- a/src/services/userService.ts
+++ /dev/null
@@ -1,20 +0,0 @@
-export class UserService {
-  getUser(id: string) {
-    return { id, name: 'legacy' };
-  }
-}
diff --git a/src/modules/users/user.repository.ts b/src/modules/users/user.repository.ts
new file mode 100644
index 0000000..2222222
--- /dev/null
+++ b/src/modules/users/user.repository.ts
@@ -0,0 +1,10 @@
+export class UserRepository {
+  async findById(id: string) {
+    return { id, name: 'refactored' };
+  }
+}
diff --git a/src/modules/users/user.service.ts b/src/modules/users/user.service.ts
new file mode 100644
index 0000000..3333333
--- /dev/null
+++ b/src/modules/users/user.service.ts
@@ -0,0 +1,12 @@
+import { UserRepository } from './user.repository.js';
+
+export class UserService {
+  constructor(private readonly repository: UserRepository) {}
+
+  getUser(id: string) {
+    return this.repository.findById(id);
+  }
+}
diff --git a/src/modules/users/index.ts b/src/modules/users/index.ts
new file mode 100644
index 0000000..4444444
--- /dev/null
+++ b/src/modules/users/index.ts
@@ -0,0 +1,2 @@
+export { UserService } from './user.service.js';
+export { UserRepository } from './user.repository.js';
`,
  },
] as const;

async function runTest(name: string, stagedDiff: string): Promise<void> {
  console.log(`Running test: ${name}`);

  try {
    const result = await analyzeStagedDiff({ stagedDiff }, config);
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    if (error instanceof ParseError) {
      console.error('ParseError:', error.message);
      if (error.cause !== undefined) {
        console.error('Cause:', error.cause);
      }
    } else if (error instanceof Error) {
      console.error('Error:', error.message);
      if (error.cause !== undefined) {
        console.error('Cause:', error.cause);
      }
    } else {
      console.error('Unknown error:', error);
    }
  }
}

async function main(): Promise<void> {
  console.log('CommitPilot X pipeline test');
  console.log(`Running ${sampleDiffs.length} scenarios against the real Gemini API...\n`);

  for (const [index, sample] of sampleDiffs.entries()) {
    await runTest(sample.name, sample.stagedDiff);

    if (index < sampleDiffs.length - 1) {
      console.log(SEPARATOR);
    }
  }

  console.log('\nAll tests finished.');
}

main().catch((error: unknown) => {
  if (error instanceof Error) {
    console.error('Fatal error:', error.message);
  } else {
    console.error('Fatal error:', error);
  }
  process.exit(1);
});
