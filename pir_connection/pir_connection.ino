// PIR Motion Sensor with Arduino Uno
// LED or Buzzer on Pin 13

int pirPin = 2;       // PIR output pin
int outputPin = 13;   // LED or buzzer pin
int pirState = LOW;   // Start assuming no motion

void setup() {
  pinMode(pirPin, INPUT);       // PIR sensor is input
  pinMode(outputPin, OUTPUT);   // LED or buzzer output  
  Serial.begin(9600);           // For debugging
}

void loop() {

  int sensorValue = digitalRead(pirPin);

  if (sensorValue == HIGH) {
    digitalWrite(outputPin, HIGH);   // Turn ON LED/buzzer

    if (pirState == LOW) {
      Serial.println("Motion detected!");
      pirState = HIGH;
    }

  } else {
    digitalWrite(outputPin, LOW);    // Turn OFF LED/buzzer

    if (pirState == HIGH) {
      Serial.println("Motion ended.");
      pirState = LOW;
    }
  }
}