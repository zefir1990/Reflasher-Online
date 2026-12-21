import ts from "typescript";
import { resolve } from "node:path";

const configuration = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
if (configuration.error) {
    throw new Error(ts.flattenDiagnosticMessageText(configuration.error.messageText, "\n"));
}
const project = ts.parseJsonConfigFileContent(configuration.config, ts.sys, ".");
const program = ts.createProgram(project.fileNames, project.options);
const checker = program.getTypeChecker();
const sourceFiles = new Set(project.fileNames.map(file => resolve(file)));
const violations = [];

for (const source of program.getSourceFiles()) {
    if (source.isDeclarationFile || !sourceFiles.has(resolve(source.fileName))) {
        continue;
    }
    const report = node => {
        const location = source.getLineAndCharacterOfPosition(node.getStart(source));
        violations.push(`${source.fileName}:${location.line + 1}:${location.character + 1}`);
    };
    const visit = node => {
        if (node.kind === ts.SyntaxKind.AnyKeyword) {
            report(node);
        } else if ((ts.isVariableDeclaration(node) || ts.isPropertyDeclaration(node) || ts.isParameter(node)) &&
            ts.isIdentifier(node.name) && (checker.getTypeAtLocation(node.name).flags & ts.TypeFlags.Any)) {
            report(node);
        } else if (ts.isFunctionLike(node) && node.body) {
            const signature = checker.getSignatureFromDeclaration(node);
            if (signature && (checker.getReturnTypeOfSignature(signature).flags & ts.TypeFlags.Any)) {
                report(node);
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(source);
}

if (violations.length) {
    console.error("Unrestricted types found in TypeScript source:\n" + violations.join("\n"));
    process.exitCode = 1;
}
