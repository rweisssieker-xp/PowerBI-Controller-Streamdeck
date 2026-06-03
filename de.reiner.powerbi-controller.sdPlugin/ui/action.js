(function () {
  let websocket;
  let context;
  let action;
  let settings = {};

  const fields = [
    "hotkey",
    "windowTitle",
    "pbixPath",
    "powerBiPath",
    "command",
    "projectFolder",
    "docsUrl",
    "extraCommand",
    "deliveryFolder",
    "snippet",
    "profileConfigPath",
    "profileName",
    "commandName"
  ];

  window.connectElgatoStreamDeckSocket = function (port, uuid, registerEvent, info, actionInfo) {
    context = uuid;
    const parsedAction = JSON.parse(actionInfo);
    action = parsedAction.action;
    settings = parsedAction.payload && parsedAction.payload.settings ? parsedAction.payload.settings : {};

    websocket = new WebSocket("ws://127.0.0.1:" + port);
    websocket.onopen = function () {
      websocket.send(JSON.stringify({ event: registerEvent, uuid: context }));
      render();
    };
    websocket.onmessage = function (event) {
      const message = JSON.parse(event.data);
      if (message.event === "didReceiveSettings" && message.payload && message.payload.settings) {
        settings = message.payload.settings;
        render();
      }
    };
  };

  function render() {
    document.querySelector('[data-for="hotkey"]').style.display = shouldShow("hotkey") ? "block" : "none";
    document.querySelector('[data-for="windowTitle"]').style.display = shouldShow("windowTitle") ? "block" : "none";
    document.querySelector('[data-for="pbixPath"]').style.display = shouldShow("pbixPath") ? "block" : "none";
    document.querySelector('[data-for="powerBiPath"]').style.display = shouldShow("powerBiPath") ? "block" : "none";
    document.querySelector('[data-for="command"]').style.display = shouldShow("command") ? "block" : "none";
    document.querySelector('[data-for="projectFolder"]').style.display = shouldShow("projectFolder") ? "block" : "none";
    document.querySelector('[data-for="docsUrl"]').style.display = shouldShow("docsUrl") ? "block" : "none";
    document.querySelector('[data-for="extraCommand"]').style.display = shouldShow("extraCommand") ? "block" : "none";
    document.querySelector('[data-for="deliveryFolder"]').style.display = shouldShow("deliveryFolder") ? "block" : "none";
    document.querySelector('[data-for="snippet"]').style.display = shouldShow("snippet") ? "block" : "none";
    document.querySelector('[data-for="profileConfigPath"]').style.display = shouldShow("profileConfigPath") ? "block" : "none";
    document.querySelector('[data-for="profileName"]').style.display = shouldShow("profileName") ? "block" : "none";
    document.querySelector('[data-for="commandName"]').style.display = shouldShow("commandName") ? "block" : "none";

    fields.forEach(function (field) {
      const input = document.getElementById(field);
      input.value = settings[field] || "";
    });
  }

  function shouldShow(field) {
    const visible = {
      "de.reiner.powerbi-controller.open": ["pbixPath", "powerBiPath"],
      "de.reiner.powerbi-controller.command": ["command"],
      "de.reiner.powerbi-controller.status": ["windowTitle"],
      "de.reiner.powerbi-controller.session": ["pbixPath", "powerBiPath", "projectFolder", "docsUrl", "extraCommand"],
      "de.reiner.powerbi-controller.delivery": ["windowTitle", "pbixPath", "deliveryFolder", "extraCommand"],
      "de.reiner.powerbi-controller.dax-snippet": ["windowTitle", "snippet"],
      "de.reiner.powerbi-controller.qa-check": ["pbixPath", "projectFolder", "deliveryFolder"],
      "de.reiner.powerbi-controller.ritual": ["windowTitle", "pbixPath", "deliveryFolder"],
      "de.reiner.powerbi-controller.panic-backup": ["pbixPath", "deliveryFolder"],
      "de.reiner.powerbi-controller.team-command": ["profileConfigPath", "profileName", "commandName"]
    };

    if (visible[action]) {
      return visible[action].indexOf(field) >= 0;
    }

    if (action === "de.reiner.powerbi-controller.open") {
      return field === "pbixPath" || field === "powerBiPath";
    }

    if (action === "de.reiner.powerbi-controller.command") {
      return field === "command";
    }

    return field === "hotkey" || field === "windowTitle";
  }

  fields.forEach(function (field) {
    document.getElementById(field).addEventListener("input", function (event) {
      settings[field] = event.target.value;
      if (!websocket || websocket.readyState !== WebSocket.OPEN) {
        return;
      }

      websocket.send(JSON.stringify({
        event: "setSettings",
        context,
        payload: settings
      }));
    });
  });
})();
