"""A stand-in for MoLight: its extend_timer action, which only records the calls.

The state of molight.calls is their number, and its attribute "last" the latest one.
The molight_test_action event adds or removes the action, as an older MoLight has none.
"""

from homeassistant.core import callback


async def async_setup(hass, _config):
    calls = 0

    @callback
    def extend_timer(call):
        nonlocal calls
        calls += 1
        hass.states.async_set("molight.calls", str(calls), {"last": dict(call.data)})

    @callback
    def set_action(event):
        if event.data["exists"]:
            hass.services.async_register("molight", "extend_timer", extend_timer)
        else:
            hass.services.async_remove("molight", "extend_timer")

    hass.states.async_set("molight.calls", "0")
    hass.services.async_register("molight", "extend_timer", extend_timer)
    hass.bus.async_listen("molight_test_action", set_action)
    return True
