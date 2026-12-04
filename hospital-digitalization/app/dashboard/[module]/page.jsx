import ModuleClient from './module-client';
export default async function ModulePage({params}){const {module}=await params;return <ModuleClient moduleName={module}/>}
