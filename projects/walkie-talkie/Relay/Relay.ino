// Relay • Classic ESP32 only, Espressif Arduino core 2.0.17.
// Same program on both radios. Broadcast is public. No recordings saved.
#include <Arduino.h>
#include <WiFi.h>
#include <esp_now.h>
#include <esp_wifi.h>
#include <driver/i2s.h>
constexpr uint32_t GROUP = 0x524C9037;
constexpr int RATE = 16000, N = 120, GAIN_MIC = 8, DIV_SPEAKER = 4;
constexpr int BOOT_KEY = 0, EXTRA_KEY = 32;
const uint8_t everyone[6]={255,255,255,255,255,255};
struct Frame {
  uint32_t group;
  uint32_t seq;
  int16_t sample[N];
};
static_assert(sizeof(Frame)==248,"Packet does not fit");
QueueHandle_t inbox;
volatile bool speaking=false;
volatile uint32_t dropped=0;
uint32_t sent=0,received=0,errors=0,previous=0,lastReport=0;
int peak=0;
void onVoice(const uint8_t*,const uint8_t* data,int size) {
  if(speaking || size!=sizeof(Frame)) return;
  Frame f;
  memcpy(&f,data,sizeof f);
  if(f.group==GROUP && !xQueueSend(inbox,&f,0)) ++dropped;
}
void audio(i2s_port_t port,bool input) {
  i2s_config_t c={};
  c.mode=(i2s_mode_t)(I2S_MODE_MASTER | (input?I2S_MODE_RX:I2S_MODE_TX));
  c.sample_rate=RATE;
  c.bits_per_sample=input?I2S_BITS_PER_SAMPLE_32BIT:I2S_BITS_PER_SAMPLE_16BIT;
  c.channel_format=I2S_CHANNEL_FMT_RIGHT_LEFT;
  c.communication_format=I2S_COMM_FORMAT_STAND_I2S;
  c.dma_buf_count=4;
  c.dma_buf_len=N;
  c.tx_desc_auto_clear=!input;
  i2s_pin_config_t p={};
  p.mck_io_num=-1;
  p.bck_io_num=input?26:14;
  p.ws_io_num=input?25:27;
  p.data_in_num=input?33:-1;
  p.data_out_num=input?-1:22;
  ESP_ERROR_CHECK(i2s_driver_install(port,&c,0,nullptr));
  ESP_ERROR_CHECK(i2s_set_pin(port,&p));
  if(!input) i2s_zero_dma_buffer(port);
}
void play(const Frame &f) {
  int16_t stereo[2*N];
  for(int i=0;i<N;i++) stereo[2*i]=stereo[2*i+1]=f.sample[i]/DIV_SPEAKER;
  size_t bytes=0;
  if(i2s_write(I2S_NUM_1,stereo,sizeof stereo,&bytes,pdMS_TO_TICKS(30))!=ESP_OK ||
     bytes!=sizeof stereo) ++errors;
}
void setup(){
  Serial.begin(115200);
  pinMode(BOOT_KEY,INPUT_PULLUP);
  pinMode(EXTRA_KEY,INPUT_PULLUP);
  pinMode(33,INPUT_PULLDOWN);
  inbox=xQueueCreate(8,sizeof(Frame));
  if(!inbox) abort();
  audio(I2S_NUM_0,true);
  audio(I2S_NUM_1,false);
  WiFi.mode(WIFI_STA);
  WiFi.setSleep(false);
  ESP_ERROR_CHECK(esp_wifi_set_channel(1,WIFI_SECOND_CHAN_NONE));
  ESP_ERROR_CHECK(esp_now_init());
  esp_now_peer_info_t peer={};
  memcpy(peer.peer_addr,everyone,6);
  peer.channel=1;
  peer.ifidx=WIFI_IF_STA;
  ESP_ERROR_CHECK(esp_now_add_peer(&peer));
  ESP_ERROR_CHECK(esp_now_register_recv_cb(onVoice));
  Serial.println("READY - release BOOT to listen. Send b for a short speaker test.");
}
void loop(){
  // Drain the microphone continuously. Only send frames while the key is down.
  static int32_t raw[2*N];
  size_t bytes=0;
  if(i2s_read(I2S_NUM_0,raw,sizeof raw,&bytes,pdMS_TO_TICKS(60))!=ESP_OK ||
     bytes!=sizeof raw){Serial.println("I2S read error");delay(100);return;}
  bool down=!digitalRead(BOOT_KEY)||!digitalRead(EXTRA_KEY);
  static int changes=0;
  if(down==speaking) changes=0;
  else if(++changes>=2){
    changes=0; speaking=down; xQueueReset(inbox);
    if(down) i2s_zero_dma_buffer(I2S_NUM_1);
    Serial.println(down?"TALK":"LISTEN");
  }
  Frame f={};
  for(int i=0;i<N;i++){
    int v=(raw[2*i]>>16)*GAIN_MIC;
    peak=max(peak,abs(v));
    f.sample[i]=constrain(v,-32767,32767);
  }
  if(speaking){
    f.group=GROUP; f.seq=++sent;
    if(esp_now_send(everyone,(const uint8_t*)&f,sizeof f)!=ESP_OK) ++errors;
  }else{
    if(Serial.read()=='b'){
      for(int i=0;i<N;i++) f.sample[i]=(i%20<10)?1200:-1200;
      for(int k=0;k<20;k++) play(f);
    }
    for(int k=0;k<2 && xQueueReceive(inbox,&f,0)==pdTRUE;k++){
      if(received && f.seq!=previous+1) Serial.println("Sequence jump");
      previous=f.seq; ++received; play(f);
    }
  }
  if(millis()-lastReport>=1000){
    lastReport=millis();
    Serial.printf("peak=%d tx=%lu rx=%lu errors=%lu queueDrops=%lu\n",peak,
      (unsigned long)sent,(unsigned long)received,(unsigned long)errors,(unsigned long)dropped);
    peak=0;
  }
}
