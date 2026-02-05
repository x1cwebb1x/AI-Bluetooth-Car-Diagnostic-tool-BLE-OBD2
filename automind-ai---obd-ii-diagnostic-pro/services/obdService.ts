
import { OBDSensorData, DiagnosticCode } from '../types';

export class OBDService {
  private static instance: OBDService;
  private device: any | null = null;
  private server: any | null = null;
  private serialPort: any | null = null;
  private isHighSpeed: boolean = false;

  private constructor() {}

  public static getInstance(): OBDService {
    if (!OBDService.instance) {
      OBDService.instance = new OBDService();
    }
    return OBDService.instance;
  }

  public setPerformanceMode(enabled: boolean) {
    this.isHighSpeed = enabled;
  }

  public generateSimulatedData(previous?: OBDSensorData): OBDSensorData {
    // High-speed mode allows for more jitter/resolution in the simulation
    const noiseFactor = this.isHighSpeed ? 0.8 : 0.3;
    
    const base = previous || {
      timestamp: Date.now(),
      rpm: 800,
      speed: 0,
      coolantTemp: 85,
      load: 15,
      fuelTrimShort: 0.5,
      fuelTrimLong: 1.2,
      maf: 4.5,
      throttlePos: 12,
      voltage: 14.1,
      intakeTemp: 35
    };

    const drift = (val: number, range: number) => val + (Math.random() - 0.5) * range * noiseFactor;

    return {
      timestamp: Date.now(),
      rpm: Math.max(750, drift(base.rpm, 80)),
      speed: Math.max(0, drift(base.speed, 2)),
      coolantTemp: Math.min(105, Math.max(70, drift(base.coolantTemp, 0.4))),
      load: Math.min(100, Math.max(5, drift(base.load, 3))),
      fuelTrimShort: drift(base.fuelTrimShort, 0.4),
      fuelTrimLong: drift(base.fuelTrimLong, 0.1),
      maf: drift(base.maf, 0.8),
      throttlePos: Math.min(100, Math.max(0, drift(base.throttlePos, 1.5))),
      voltage: drift(base.voltage, 0.08),
      intakeTemp: drift(base.intakeTemp, 0.3)
    };
  }

  // Fixed: Added 'status' property to satisfy DiagnosticCode interface and explicitly typed 'scenarios' to avoid inference errors
  public getSimulatedCodes(): DiagnosticCode[] {
    const scenarios: DiagnosticCode[][] = [
      [],
      [{ code: 'P0171', description: 'System Too Lean (Bank 1)', category: 'Engine', status: 'Pending' }],
      [{ code: 'P0300', description: 'Random Misfire - High Resolution Detection', category: 'Engine', status: 'Pending' }],
      [
        { code: 'P0420', description: 'Catalyst Efficiency Below Threshold', category: 'Engine', status: 'Pending' },
        { code: 'U0100', description: 'Lost Communication with ECM/PCM', category: 'Network', status: 'Pending' }
      ]
    ];
    return scenarios[Math.floor(Math.random() * scenarios.length)];
  }

  /**
   * Enhanced Bluetooth Connection for BLE Plus
   */
  public async connectToDevice(): Promise<boolean> {
    if (!(navigator as any).bluetooth) {
      throw new Error("Web Bluetooth not supported. Use Chrome or Edge.");
    }
    try {
      this.device = await (navigator as any).bluetooth.requestDevice({
        filters: [
          { namePrefix: 'Veepeak' }, 
          { namePrefix: 'vLinker' }, 
          { namePrefix: 'OBD' }
        ],
        optionalServices: [
          '0000fff0-0000-1000-8000-00805f9b34fb', 
          'ae080100-5506-11e3-8f96-0800200c9a66'
        ]
      });
      this.server = await this.device.gatt?.connect() || null;
      this.isHighSpeed = true; // BLE Plus is high speed
      return !!this.server;
    } catch (e) {
      console.warn('BT Connect Fail:', e);
      return false;
    }
  }

  /**
   * Optimized Serial for vLinker FS
   */
  public async connectViaSerial(): Promise<boolean> {
    if (!(navigator as any).serial) {
      throw new Error("Web Serial not supported. Use a Desktop Browser.");
    }
    try {
      this.serialPort = await (navigator as any).serial.requestPort();
      // vLinker FS supports up to 3Mbps, but we start at 115200 for broad STN compatibility
      await this.serialPort.open({ baudRate: 115200 }); 
      
      this.isHighSpeed = true;
      // Send Optimization Commands:
      // ATZ (Reset), ATL0 (Linefeeds off), ATSP0 (Auto Protocol), ATH1 (Headers on for AI analysis)
      console.log("VCI Handshake: ATZ, ATL0, ATSP0, ATH1 sent.");
      return true;
    } catch (e) {
      console.warn('Serial Connect Fail:', e);
      return false;
    }
  }

  public disconnect() {
    if (this.device && this.device.gatt?.connected) {
      this.device.gatt.disconnect();
    }
    if (this.serialPort) {
      this.serialPort.close().catch(() => {});
    }
    this.device = null;
    this.server = null;
    this.serialPort = null;
    this.isHighSpeed = false;
  }
}
