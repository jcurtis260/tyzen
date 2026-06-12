import type { ModuleId } from "@/lib/types/core";
import type { ServiceModule } from "@/modules/types";
import { kitchenExtractModule } from "@/modules/kitchen-extract/config";
import { tankCleanModule } from "@/modules/tank-clean/config";
import { ductGreaseTrapModule } from "@/modules/duct-grease-trap/config";
import { fireDampersModule } from "@/modules/fire-dampers/config";

const MODULES: Record<ModuleId, ServiceModule> = {
  "kitchen-extract": kitchenExtractModule,
  "tank-clean": tankCleanModule,
  "duct-grease-trap": ductGreaseTrapModule,
  "fire-dampers": fireDampersModule,
};

export function getModule(id: ModuleId): ServiceModule {
  const module = MODULES[id];
  if (!module) throw new Error(`Unknown module: ${id}`);
  return module;
}

export function getAllModules(): ServiceModule[] {
  return Object.values(MODULES);
}

export function isModuleId(value: string): value is ModuleId {
  return value in MODULES;
}
