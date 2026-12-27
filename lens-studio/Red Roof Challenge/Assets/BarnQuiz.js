var label = script.getSceneObject().getComponent("Component.Text");
var questionVisible = false;
var answered = false;

function findMarker(object) {
    var tracker = object.getComponent("Component.MarkerTrackingComponent");
    if (tracker) {
        return tracker;
    }
    for (var index = 0; index < object.getChildrenCount(); index++) {
        var childTracker = findMarker(object.getChild(index));
        if (childTracker) {
            return childTracker;
        }
    }
    return null;
}

function beginQuiz() {
    if (questionVisible) {
        return;
    }
    questionVisible = true;
    label.text = "照片中的屋頂是紅色的。\n\n左半邊：是　｜　右半邊：否";
}

script.createEvent("OnStartEvent").bind(function () {
    if (!label) {
        print("BarnQuiz must be attached to the Screen Text object.");
        return;
    }
    label.text = "";
    for (var index = 0; index < global.scene.getRootObjectsCount(); index++) {
        var tracker = findMarker(global.scene.getRootObject(index));
        if (tracker) {
            tracker.onMarkerFound = beginQuiz;
            if (tracker.isTracking()) {
                beginQuiz();
            }
            return;
        }
    }
    print("BarnQuiz could not find an image marker tracker.");
});

script.createEvent("TapEvent").bind(function (event) {
    if (!questionVisible || answered) {
        return;
    }
    answered = true;
    label.text = event.getTapPosition().x < 0.5
        ? "答對了！\n屋頂是紅色的。"
        : "再觀察一下。\n屋頂是紅色的。";
});
