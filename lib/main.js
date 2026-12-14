'use strict';

const pkg = require('../package.json');
// const onml = require('onml');


const mode0 = (usb) => {
  console.log('mode0', usb); // eslint-disable-line no-console
};

const mode1 = (usb) => {
  console.log('mode1', usb); // eslint-disable-line no-console
};

const mode2 = (usb) => {
  console.log('mode2', usb); // eslint-disable-line no-console
};

const mode3 = (usb) => {
  console.log('mode3', usb); // eslint-disable-line no-console
};

const modes = [
  {name: 'USB Dual_Serial',     id: 0x55da, fn: mode0},
  {name: 'USB To UART+SPI+I2C', id: 0x55db, fn: mode1}, // VCP mode
  {name: 'HID To UART+SPI+I2C', id: 0x55dc, fn: mode2}, // HID mode
  {name: 'USB To UART+JTAG',    id: 0x55dd, fn: mode3}
];

const onClickUsb = async () => {
  const usb = await navigator.usb.requestDevice({filters: [
    {vendorId: 0x1a86, productId: 0x55db} // VCP mode
  ]});
  // detect mode index
  const {productId} = usb;
  const mode = modes.findIndex((e) => productId === e.id);
  modes[mode].fn(usb);
};

const cmd = {
  spi:  { init: 0xC0, DATA: 0xC2, readConfig: 0xCA},
  i2c:  { INIT: 0xAA },
  gpio: { CTRL: 0xBE }
};

const onClickHid = async () => {
  const hid = await navigator.hid.requestDevice({filters: [
    {vendorId: 0x1a86, productId: 0x55dc}  // HID mode
  ]});
  const [
    , // UART1
    dev1  // SPI+I2C+GPIO+JTAG
  ] = hid;

  await dev1.open();

  dev1.addEventListener('inputreport', (e) => {
    const data = new Uint8Array(e.data.buffer);
    console.log('dev1', data); // eslint-disable-line no-console
  });

  // const req = new Uint8Array([
  //   cmd.spi.readConfig,
  //   0x1a, 0, // length 1a?
  //   0, 0, 4, 1, 0, 0,
  //   0, // Byte 9 bit 1: Clock polarity
  //   0,
  //   0, // Byte 11, bit 0: Clock phase
  //   0, 0, 2,
  //   0, // Byte 15 bit 5:3: clock divisor, values from 0-7
  //   0,
  //   0x80, // Byte 17 bit 7: byte order: 1 = LSB, 0 = MSB
  //   0, 7, 0,
  //   0, 0, // Byte 21-22: SPI operation Interval
  //   0, // Byte 23: SPI Out Default Data
  //   0, // CS Polarity: bit 7 CS2, bit 6 CS1, 0 = active low
  //   0, 0, 0, 0,
  //   // padding
  //   0, 0, 0,
  //   0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  //   0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
  // ]);

  const spiModes = [
    [0, 0, 0, 0],
    [0, 0, 1, 0],
    [2, 0, 0, 0],
    [2, 0, 1, 0]
  ];

  const spiClockSpeeds = [
    0, 1, 2, 3, 4, 5, 6, 7
  ].map(e => (e << 3));

  const spiMsbs = [0x00, 0x80];

  const spiMode16Bits = [0x80, 0x00];

  const req = new Uint8Array([ // eslint-disable-line no-unused-vars
    // cmd.spi.readConfig,
    // 0x00,
    0x1d, 0x00, // length
    cmd.spi.init, // cmd
    0x1a, 0x00, 0x00, 0x00, 0x04, 0x01, 0x00, spiMode16Bits[1],
    ...spiModes[3],
    0x00, 0x02,
    spiClockSpeeds[1],
    0x00,
    spiMsbs[0],
    0x00, 0x07, 0x00,
    0x00, 0x00, /* write read interval */
    0xff, // Output MISO data during MOSI read ?
    0x00, // CS Polarity. 0x80 - active high CS0, 0x40 - active high CS1
    0x00, 0x00, 0x00, 0x00
  ]);

  const reqReset = new Uint8Array([
    0x04, 0x00, // length
    cmd.spi.readConfig, // cmd
    0x01, 0x00, 0x01, 0x00
  ]);

  // const req = new Uint8Array([ // reset device
  //   0x00, 0x04, 0x00, 0xca, 0x01, 0x00, 0x01, 0x00
  // ]);

  // const req = new Uint8Array([
  //   cmd.spi.readConfig,
  //   0x1, 0,
  //   0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  //   0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  //   // 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  //   // 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
  // ]);

  console.log('req', reqReset); // eslint-disable-line no-console
  await dev1.sendReport(0, reqReset);
};

const onLoad = async () => {
  console.log(pkg.name, pkg.version); // eslint-disable-line no-console
  // activate button
  const $root = document.getElementById('root'); // Root div for the application
  Object.assign($root.style, {
  });

  const $buttonUsb = document.createElement('div');
  Object.assign($buttonUsb.style, {
    padding: '10px',
    margin: '10px',
    background: '#111',
    color: '#fff'
  });
  $buttonUsb.innerHTML = 'USB';
  $root.appendChild($buttonUsb);
  $buttonUsb.addEventListener('click', onClickUsb);

  const $buttonHid = document.createElement('div');
  Object.assign($buttonHid.style, {
    margin: '10px',
    padding: '10px',
    background: '#111',
    color: '#fff'
  });
  $buttonHid.innerHTML = 'HID';
  $root.appendChild($buttonHid);
  $buttonHid.addEventListener('click', onClickHid);
};

document.addEventListener('DOMContentLoaded', onLoad);
