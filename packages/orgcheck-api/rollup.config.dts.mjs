import { dts } from 'rollup-plugin-dts';

/**
 * Rollup configuration that only generates the bundled type declarations (dist/orgcheck.d.ts).
 * It is shared by the full build (rollup.config.mjs) and by the "build:types" script,
 * which other packages (like the React app) use to get fresh types without building the JS bundle.
 */
export default {
    input: './src/orgcheck.ts',
    output: { file: './dist/orgcheck.d.ts', format: 'es' },
    plugins: [
        dts({
            tsconfig: './tsconfig.build.json',
            compilerOptions: { 
                paths: { 
                    'src/*': ['./src/*'], 
                    'tslib': ['./node_modules/tslib/tslib.d.ts'] 
                } 
            }
        })
    ]
};
