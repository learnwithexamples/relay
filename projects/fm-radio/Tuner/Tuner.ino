// Tuner • FM/AM radio. Classic ESP32 + Si4732 radio chip + small OLED screen.
// Libraries (Arduino Library Manager): "PU2CLR SI4735", "Adafruit SSD1306", "Adafruit GFX Library".
// It only receives. It never transmits.
#include <Arduino.h>
#include <Wire.h>
#include <SI4735.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

constexpr int PIN_SDA = 21, PIN_SCL = 22, PIN_RESET = 27;
constexpr int PIN_UP = 32, PIN_DOWN = 33, PIN_BAND = 25, PIN_VOL = 26;
constexpr uint32_t HOLD_MS = 600;       // hold a tuning button this long to search
constexpr uint8_t VOL_MAX = 63, VOL_STEP = 7;

struct Band {
  const char* name;
  uint16_t low, high, now, step;        // FM counts in units of 10 kHz, AM in kHz
};
Band bands[2] = {
  {"FM", 8790, 10790, 9910, 20},        // 87.9 to 107.9 MHz in 0.2 MHz steps (Americas)
  {"AM", 530, 1700, 1010, 10}           // 530 to 1700 kHz in 10 kHz steps (Americas)
};
// Europe, Africa, Asia: use {"FM", 8750, 10800, 9910, 10} and {"AM", 531, 1602, 999, 9}

struct Key {
  int pin;
  bool down;
  bool held;
  uint32_t since;
};
Key keyUp = {PIN_UP}, keyDown = {PIN_DOWN}, keyBand = {PIN_BAND}, keyVol = {PIN_VOL};

SI4735 radio;
Adafruit_SSD1306 screen(128, 64, &Wire, -1);
bool hasScreen = false;
int band = 0;                           // 0 = FM, 1 = AM
uint8_t volume = 35;
uint32_t lastReport = 0;

// 0 = nothing happened, 1 = short tap (on release), 2 = held down for HOLD_MS
int check(Key &k) {
  bool now = !digitalRead(k.pin);       // pull-up: LOW means pressed
  int event = 0;
  if (now && !k.down) { k.since = millis(); k.held = false; }
  if (now && k.down && !k.held && millis() - k.since >= HOLD_MS) { k.held = true; event = 2; }
  if (!now && k.down && !k.held) event = 1;
  k.down = now;
  return event;
}

void useBand() {
  Band &b = bands[band];
  if (band == 0) {
    radio.setFM(b.low, b.high, b.now, b.step);
    radio.setSeekFmLimits(b.low, b.high);
    radio.setSeekFmSpacing(b.step);
  } else {
    radio.setAM(b.low, b.high, b.now, b.step);
    radio.setSeekAmLimits(b.low, b.high);
    radio.setSeekAmSpacing(b.step);
  }
  delay(100);
  radio.setVolume(volume);
}

void show() {
  Band &b = bands[band];
  b.now = radio.getFrequency();
  radio.getCurrentReceivedSignalQuality();
  int rssi = radio.getCurrentRSSI();    // signal strength in dBµV
  int snr = radio.getCurrentSNR();      // how far the station stands above the noise, in dB
  char text[16];
  if (band == 0) snprintf(text, sizeof text, "%u.%u MHz", b.now / 100, (b.now % 100) / 10);
  else snprintf(text, sizeof text, "%u kHz", b.now);
  Serial.printf("%s %s rssi=%d snr=%d volume=%u\n", b.name, text, rssi, snr, volume);
  if (!hasScreen) return;
  screen.clearDisplay();
  screen.setTextColor(SSD1306_WHITE);
  screen.setTextSize(1);
  screen.setCursor(0, 0);
  screen.printf("%s   vol %u", b.name, volume);
  screen.setTextSize(2);
  screen.setCursor(0, 18);
  screen.print(text);
  screen.setTextSize(1);
  screen.setCursor(0, 44);
  screen.printf("signal %d  snr %d", rssi, snr);
  screen.fillRect(0, 56, constrain(rssi, 0, 64) * 2, 8, SSD1306_WHITE);
  screen.display();
}

void step(bool up) { if (up) radio.frequencyUp(); else radio.frequencyDown(); }
void seek(bool up) {
  Serial.println(up ? "Searching up..." : "Searching down...");
  if (up) radio.seekStationUp(); else radio.seekStationDown();
}
void nextBand() {
  bands[band].now = radio.getFrequency();
  band = 1 - band;
  useBand();
}
void louder() {
  volume = volume + VOL_STEP > VOL_MAX ? VOL_STEP : volume + VOL_STEP;   // wraps round to quiet
  radio.setVolume(volume);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_UP, INPUT_PULLUP);
  pinMode(PIN_DOWN, INPUT_PULLUP);
  pinMode(PIN_BAND, INPUT_PULLUP);
  pinMode(PIN_VOL, INPUT_PULLUP);
  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.beginTransmission(0x3C);           // knock on the screen's address
  hasScreen = Wire.endTransmission() == 0 // 0 means a chip answered
              && screen.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  if (!hasScreen) Serial.println("No screen found at address 0x3C. Carrying on without it.");
  int16_t address = radio.getDeviceI2CAddress(PIN_RESET);
  if (address == 0) {
    Serial.println("No Si473x radio chip answered. Check 3V3, GND, SDA, SCL and RST.");
    if (hasScreen) {
      screen.clearDisplay(); screen.setTextColor(SSD1306_WHITE); screen.setCursor(0, 0);
      screen.println("Radio chip not found"); screen.display();
    }
    while (true) delay(1000);
  }
  Serial.printf("Radio chip found at I2C address 0x%02X\n", address);
  radio.setup(PIN_RESET, POWER_UP_FM);
  delay(300);
  useBand();
  Serial.println("READY - keys: u d = step, U D = search, b = band, v = volume");
  show();
}

void loop() {
  bool changed = false;
  int e;
  if ((e = check(keyUp)))   { if (e == 1) step(true);  else seek(true);  changed = true; }
  if ((e = check(keyDown))) { if (e == 1) step(false); else seek(false); changed = true; }
  if (check(keyBand) == 1)  { nextBand(); changed = true; }
  if (check(keyVol) == 1)   { louder();   changed = true; }
  switch (Serial.read()) {              // the same controls from the Serial Monitor
    case 'u': step(true);  changed = true; break;
    case 'd': step(false); changed = true; break;
    case 'U': seek(true);  changed = true; break;
    case 'D': seek(false); changed = true; break;
    case 'b': nextBand();  changed = true; break;
    case 'v': louder();    changed = true; break;
  }
  if (changed || millis() - lastReport >= 1000) { lastReport = millis(); show(); }
  delay(20);                            // checking keys 50 times a second also hides contact bounce
}
