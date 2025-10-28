import { Project } from "ts-morph";

const project = new Project({ tsConfigFilePath: "tsconfig.json" });

for (const f of project.getSourceFiles()) {
  console.log(`\n=== ${f.getFilePath()} ===`);
  f.getImportDeclarations().forEach(d =>
    console.log(`import "${d.getModuleSpecifierValue()}"`)
  );
  f.getClasses().forEach(c =>
    console.log(`Class: ${c.getName()}`)
  );
  f.getFunctions().forEach(fn =>
    console.log(`Function: ${fn.getName()}`)
  );
}
