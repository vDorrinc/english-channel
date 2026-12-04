import { Config } from "@remotion/cli/config";

// WebGL (three.js) on Windows renders reliably through ANGLE.
Config.setChromiumOpenGlRenderer("angle");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setConcurrency(2);
Config.setPixelFormat("yuv420p");
Config.setColorSpace("bt709");      // tv-range BT.709 (without this the JPEG frames produce yuvj420p)
Config.setCodec("h264");
Config.setCrf(18);
