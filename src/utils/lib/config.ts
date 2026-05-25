interface RuntimeConfig {
  apiUrl: string;
  googleClientId: string;
}

let runtimeConfig: RuntimeConfig = {
  apiUrl: "",
  googleClientId: "",
};

export async function loadConfig(): Promise<void> {
  try {
    const res = await fetch("/config.json");
    const data: RuntimeConfig = await res.json();
    runtimeConfig = data;
  } catch {
    console.log("something went wrong.");
  }
}

export const getConfig = (): RuntimeConfig => runtimeConfig;
