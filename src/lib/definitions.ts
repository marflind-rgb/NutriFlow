

export type IngredientSource = Record<string, string>;

export type Formula = {
  id: string;
  name: string;
  brand: string;
  price?: string;
  volume: number; // in mL
  energy: number; // in kcal/mL
  protein: number; // in g/100mL
  carbohydrates: number; // in g/100mL
  image: string;
  composition: 'Polimérica' | 'Oligomérica' | 'Especial' | 'Módulos' | 'Semielemental' | '';
  presentation?: 'Líquido' | 'En polvo';
  presentationFull: string;
  specialConditions: ('Enfermedad hepática' | 'Enfermedad renal' | 'Enfermedad respiratoria' | 'DM e hiperglucemia' | 'Cáncer y Caquexia')[];
  caloricDensity: 'Hipocalórica' | 'Normocalórica' | 'Hipercalórica' | '';
  proteinContent: 'Hipoproteica' | 'Normoproteica' | 'Hiperproteica' | '';
  specialFeatures: string[];
  administrationSystem: 'Abierto' | 'Cerrado';
  density?: string;
  caloricDistribution?: Record<string, string>;
  macrosPerPortion?: Record<string, string>;
  preparation?: string;
  nutritionalInfo: {
    containerHeader?: string;
    per100ml?: Record<string, string>;
    perContainer?: Record<string, string>;
  };
  osmolarity: number | string;
  ingredients: string[] | IngredientSource;
  allergens: string[];
};

export type GlimPhenotypic = 'weightLoss' | 'lowBmi' | 'muscleMass';
export type GlimEtiologic = 'foodIntake' | 'inflammation';

export type Patient = {
  id: string;
  name: string;
  admissionDate?: string;
  diasDeEstancia?: number;
  reasonForAdmission?: string;
  medicalDiagnosis?: string;
  prescription: string;
  age: number | '';
  sex: 'Masculino' | 'Femenino';
  currentWeight: number | '';
  usualWeight?: number | '';
  height: number | '';
  cb?: number | ''; // Circunferencia Braquial
  cp?: number | ''; // Circunferencia de Pantorrilla
  nfpe: {
    muscleCondition: {
        lossLevel: 'Normal' | 'Leve' | 'Moderada' | 'Severa' | '';
    };
    fatCondition: {
        lossLevel: 'Normal' | 'Leve' | 'Moderada' | 'Grave' | '';
    };
    hydration: {
        edema: '' | '1+' | '2+' | '3+' | 'Ninguno';
        ascitis: '' | '1+' | '2+' | '3+' | 'Ninguno';
    };
    deficiencies: string;
  };
  screening: {
    glim: {
        active: boolean;
        weightLoss: 'ninguno' | 'moderada' | 'grave';
        lowBmi: 'ninguno' | 'moderada' | 'grave';
        muscleMass: 'ninguno' | 'moderada' | 'grave';
        foodIntake: boolean;
        inflammation: boolean;
    };
    vgs: {
      active: boolean;
      result: '' | 'A' | 'B' | 'C';
    };
    must: {
      active: boolean;
      imc: '' | '0' | '1' | '2';
      weightLoss: '' | '0' | '1' | '2';
      foodIntake: '' | '0' | '2';
    };
    nrs: {
      active: boolean;
      nutritionalStatus: '' | '0' | '1' | '2' | '3';
      diseaseSeverity: '' | '0' | '1' | '2' | '3';
    }
  },
  nutritionalDiagnosis: {
    problem?: string;
    etiology?: string;
    signs?: string;
  };
  interventionDay?: string;
  interventionDate?: string;
  fastingType: '' | 'Ayuno corto' | 'Ayuno prolongado';
  metabolicPhase: '' | 'Fase Flow Temprano' | 'Fase Flow Tardía';
  metabolicStressLevel: '' | '0' | '1' | '2' | '3';
  urea24h?: number | '';
  requirements: {
    energyKcalKg: number | '';
    proteinGKg: number | '';
    carbohydratesPercent?: number | '';
    propofol?: {
      active: boolean;
      type?: '1.1' | '2.2';
      infusionRate?: number;
      hours?: number;
    };
    specializedModules?: {
        active: boolean;
        selected: {
            id: string;
            servings: number;
        }[];
    };
    stressFactor?: number | '';
    pennStateTmax?: number | '';
    pennStateVe?: number | '';
    calculationType: 'quick' | 'mifflin' | 'penn-state' | 'harris-benedict';
    vct?: number;
    percentageToCover: '50' | '75' | '100' | 'custom';
    customPercentage?: number;
  };
  selectedFormulas: {
    id: string;
    servings: number;
  }[];
  finalPrescription: string[];
  prescriptionDetails: {
    intervention: string;
    method: 'Continua' | 'Intermitente' | 'Bolos';
    feedsPerDay: number | '';
    volumePerFeed: number | '';
    frequencyHours: number | '';
    dilution: string;
    observations: string;
  };
  neIndications: {
    hemodynamicStability: boolean;
    hemodynamicStabilityDetails: {
        fc: boolean;
        tam: boolean;
        ta: boolean;
        so2: boolean;
        idc: boolean;
        lc: boolean;
        rd: boolean;
        lactato: boolean;
        dco2: boolean;
        svc: boolean;
    };
    functionalGITract: boolean;
    inabilityToCoverOral: boolean;
    malnutritionRisk: boolean;
    earlyStartCritical: boolean;
  };
  contraindications: {
    inestabilidadHemodinamica: boolean;
    obstruccionIntestinal: boolean;
    ileoParalitico: boolean;
    perforacionGastrointestinal: boolean;
    isquemiaIntestinal: boolean;
    fistulasAltoDebito: boolean;
    hemorragiaGastrointestinalGrave: boolean;
    malabsorcionGastrointestinalGrave: boolean;
    vomitosDiarrea: boolean;
    ileoParcial: boolean;
    pancreatitisAguda: boolean;
    peritonitisDifusa: boolean;
  };
  refeedingSyndromeRisk: {
    moderate: {
        active: boolean;
        imc: boolean;
        weightLoss: boolean;
        intake: boolean;
        exam: boolean;
        electrolytes: boolean;
    };
    significant: {
        active: boolean;
        imc: boolean;
        weightLoss: boolean;
        intake: boolean;
        exam: boolean;
        electrolytes: boolean;
    };
  };
  enteralAccess: {
    type?: string;
    other?: string;
  };
  monitoring: {
    parameters: {
      glicemia: boolean;
      electrolitos: boolean;
      funcionRenal: boolean;
      funcionHepatica: boolean;
      trigliceridos: boolean;
      balanceHidrico: boolean;
      signosVitales: boolean;
      toleranciaGastro: boolean;
      funcionalidad: boolean;
      composicionCorporal: boolean;
    },
  },
};

export type ClinicalGuideline = {
  id: string;
  title: string;
  society: string;
  image: string;
  pdfUrl: string;
  summaryKeywords: string;
  year: number;
};

export type FilterCategory = keyof Filters;

export type Filters = {
  collection?: string;
  presentation: string[];
  aporteDeNutrientes: string[];
  composition: string[];
  caloricDensity: string[];
  proteinContent: string[];
  osmolarity: string[];
  modules: string[];
  specialConditions: string[];
  other: string[];
};




      











      
