// @input Component.MarkerTrackingComponent woodTracker
// @input Component.MarkerTrackingComponent barnTracker
// @input Asset.RemoteServiceModule remoteServiceModule

var stableSeconds = 0.35;
var visibleId = "";
var since = 0;
var cooldownUntil = 0;
var waitingForResponse = false;
var sent = false;

script.createEvent("UpdateEvent").bind(function () {
    if (sent || waitingForResponse || !script.remoteServiceModule || !script.woodTracker || !script.barnTracker) {
        return;
    }

    var woodVisible = script.woodTracker.isTracking();
    var barnVisible = script.barnTracker.isTracking();
    var id = woodVisible === barnVisible ? "" : (woodVisible ? "A" : "B");
    var now = getTime();

    if (visibleId !== id) {
        visibleId = id;
        since = now;
    }
    if (!id || now < cooldownUntil || now - since < stableSeconds) {
        return;
    }

    waitingForResponse = true;
    var request = global.RemoteApiRequest.create();
    request.endpoint = "marker_found";
    request.parameters = { building_id: id };
    script.remoteServiceModule.performApiRequest(request, function (response) {
        waitingForResponse = false;
        sent = response.statusCode === 1;
        cooldownUntil = getTime() + 2;
    });
});
