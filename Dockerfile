FROM lscr.io/linuxserver/chromium:latest
ENV PUID=1000 PGID=1000 TZ=Asia/Dhaka CUSTOM_PORT=3000
ENV CHROME_CLI="--disable-features=DisableLoadExtensionCommandLineSwitch --load-extension=/opt/extensions/vwb,/opt/extensions/bdris-balua"
COPY extensions /opt/extensions
RUN chmod -R a+rX /opt/extensions && ls /opt/extensions/vwb/manifest.json /opt/extensions/bdris-balua/manifest.json
EXPOSE 3000
