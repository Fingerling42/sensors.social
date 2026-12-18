// Receiving stations of our Meshtastic LoRa mesh: they hear sensors over the radio and forward
// their readings to the map. Placed where the antenna is: our own office stations are shown at the
// office, next to its sensors (Sergei, 18.12); a station at someone's home is rounded to about 1 km. `sensors` are the map ids of the sensors this station forwards; `interval_s` is how often
// those sensors send over LoRa (firmware lora_uart_sending_intervall_ms), for the delivery share.
export default [
  {
    id: "oscar",
    name: "Receiving station, Limassol",
    lat: 34.70905,
    lng: 33.0674,
    interval_s: 180,
    sensors: ["56035a41c6c881c80e25f74f3df5f8c9bd94bd4bc2498a492b3b4402156e9526"],
  },
];
