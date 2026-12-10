import { Bike, Car, Tractor, Truck } from "lucide-react";
import type { CategoryId } from "@contracts/marketplace";
import { carTypes, getCarMakes, getCarModels, commercialMakes, commercialModels, commercialTypeOptions, type VehicleGroupId } from "@/carCategories";
import { motorcycleTypes, getMotorcycleMakes, getMotorcycleModels } from "@/motorcycleCategories";
import { farmTypes, farmMakes, farmModels } from "@contracts/farm";
import { useI18n } from "@/i18n/i18n-context";
import "./VehicleGroupSelector.css";

type TabsProps = {
  value: VehicleGroupId | "all";
  onChange: (group: VehicleGroupId | "all") => void;
  /** Show an "All" tab (browse/search). The post-a-listing form always has a group chosen. */
  allowAll?: boolean;
  variant?: "light" | "dark";
  label?: string;
};

/** Top-level Commercial Trucks | Cars & Light Vehicles selector. */
export function VehicleGroupTabs({ value, onChange, allowAll = false, variant = "light", label = "Vehicle category" }: TabsProps) {
  const { t } = useI18n();
  const tabs = [
    ...(allowAll ? [{ id: "all" as const, label: t("common.all"), Icon: null }] : []),
    { id: "commercial-trucks" as const, label: t("nav.trucks"), Icon: Truck },
    { id: "cars-light" as const, label: t("nav.cars"), Icon: Car },
    { id: "motorcycles" as const, label: t("nav.motorcycles"), Icon: Bike },
    { id: "farm" as const, label: t("nav.farm"), Icon: Tractor },
  ];
  return (
    <div className={`vgroup-tabs vgroup-${variant}`} role="radiogroup" aria-label={label}>
      {tabs.map(({ id, label: text, Icon }) => (
        <button key={id} type="button" role="radio" aria-checked={value === id} className={value === id ? "is-active" : ""} onClick={() => onChange(id)} data-group={id}>
          {Icon && <Icon size={17} aria-hidden="true" />}
          <span>{text}</span>
        </button>
      ))}
    </div>
  );
}

type CascadeProps = {
  group: VehicleGroupId;
  /** Commercial group: an existing category id. Cars group: a body type id. "" = any. */
  type: string;
  make: string;
  model: string;
  onChange: (next: { type: string; make: string; model: string }) => void;
  idPrefix?: string;
  variant?: "light" | "dark";
  /** Hide the Type dropdown (used when the existing category radio list already provides it). */
  hideType?: boolean;
};

/** Type -> Make -> Model cascading dropdowns for one group. Model options depend on the chosen make. */
export function VehicleCascade({ group, type, make, model, onChange, idPrefix = "vc", variant = "light", hideType = false }: CascadeProps) {
  const { t } = useI18n();
  const isCars = group === "cars-light";
  const isMoto = group === "motorcycles";
  const isFarm = group === "farm";
  // Cars, motorcycles and farm equipment keep their type in FilterState.bodyType.
  const hasOwnTypes = isCars || isMoto || isFarm;
  const typeLabel = isFarm ? t("farm.type") : isCars ? "Body type" : isMoto ? "Motorcycle type" : "Type";
  const makes = isFarm ? farmMakes(type || undefined) : isMoto ? getMotorcycleMakes(type || undefined) : isCars ? getCarMakes(type || undefined) : type ? commercialMakes(type as CategoryId) : [];
  const models = !make ? [] : isFarm ? farmModels(type || undefined, make) : isMoto ? getMotorcycleModels(type || undefined, make) : isCars ? getCarModels(type || undefined, make) : commercialModels(type as CategoryId, make);
  const makeDisabled = !hasOwnTypes && !type;

  return (
    <div className={`vcascade vcascade-${variant}${hideType ? " vcascade-two" : ""}`} data-group={group}>
      {!hideType && <label htmlFor={`${idPrefix}-type`}>
        <span>{typeLabel}</span>
        <select id={`${idPrefix}-type`} value={type} onChange={(e) => onChange({ type: e.target.value, make: "", model: "" })}>
          <option value="">{isFarm ? t("farm.anyType") : isCars ? "Any body type" : isMoto ? "Any motorcycle type" : "Any type"}</option>
          {isFarm
            ? farmTypes.map((item) => <option key={item.id} value={item.id}>{t(item.id === "tractor" ? "farm.tractor" : item.id === "combine" ? "farm.combine" : item.id === "trailer" ? "farm.trailer" : "farm.other")}</option>)
            : isMoto
            ? motorcycleTypes.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)
            : isCars
              ? carTypes.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)
              : commercialTypeOptions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </label>}
      <label htmlFor={`${idPrefix}-make`}>
        <span>Make</span>
        <select id={`${idPrefix}-make`} value={make} disabled={makeDisabled} onChange={(e) => onChange({ type, make: e.target.value, model: "" })}>
          <option value="">{makeDisabled ? "Select a type first" : "Any make"}</option>
          {makes.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
      <label htmlFor={`${idPrefix}-model`}>
        <span>Model</span>
        <select id={`${idPrefix}-model`} value={model} disabled={!make} onChange={(e) => onChange({ type, make, model: e.target.value })}>
          <option value="">{make ? "Any model" : "Select a make first"}</option>
          {models.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
    </div>
  );
}
