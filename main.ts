namespace i2c_gamepad {
    let rcv: number[] = [0,0,0,0,0,0,0]

    let onUpdate = () => { }

    let events: any[] = []

    /**
    * ButtonList+
    */
    export enum ButtonList {
        //% block="A" enumval=0
        A,
        //% block="B" enumval=1
        B,
        //% block="X" enumval=2
        X,
        //% block="Y" enumval=3
        Y,
        //% block="LEFT_BUMPER" enumval=4
        LEFT_BUMPER,
        //% block="RIGHT_BUMPER" enumval=5
        RIGHT_BUMPER,
        //% block="LEFT_TRIGGER" enumval=6
        LEFT_TRIGGER,
        //% block="RIGHT_TRIGGER" enumval=7
        RIGHT_TRIGGER,
        //% block="START" enumval=8
        START,
        //% block="SELECT" enumval=9
        SELECT,
        //% block="LEFT_JOYSTICK" enumval=10
        LEFT_JOYSTICK,
        //% block="RIGHT_JOYSTICK" enumval=11
        RIGHT_JOYSTICK,
        //% block="DPAD_UP" enumval=12
        DPAD_UP,
        //% block="DPAD_DOWN" enumval=13
        DPAD_DOWN,
        //% block="DPAD_LEFT" enumval=14
        DPAD_LEFT,
        //% block="DPAD_RIGHT" enumval=15
        DPAD_RIGHT
    }

    /**
    * AxisList
    */
    export enum AxisList {
        //% block="LEFT_JOYSTICK_X" enumval=0
        LEFT_JOYSTICK_X,
        //% block="LEFT_JOYSTICK_Y" enumval=1
        LEFT_JOYSTICK_Y,
        //% block="RIGHT_JOYSTICK_X" enumval=2
        RIGHT_JOYSTICK_X,
        //% block="RIGHT_JOYSTICK_Y" enumval=3
        RIGHT_JOYSTICK_Y,
    }    
    
    /**
    * TriggerList
    */
    export enum TriggerList {
        //% block="LEFT_TRIGGER" enumval=4
        LEFT_TRIGGER = 4,
        //% block="RIGHT_TRIGGER" enumval=5
        RIGHT_TRIGGER = 5
    }

    //% weight=100
    //% blockId=onButtonPressed block="on button %num pressed"
    export function onButtonPressed(num: ButtonList, body: () => void): void {
        events[num] = num;
        control.onEvent(666666 + num, 1, body, EventFlags.DropIfBusy)
    }

    /**
     * Get state of gamepad button
     * @param num button number (0-15)
     */
    //% weight=90
    //% num.min=0
    //% num.max=15
    //% blockId="isButtonPressed" block="is button %num pressed"
    export function button_is_pressed(num: ButtonList): boolean {
        return (num >= 0 && num < 16 && ((rcv[6] & (2 ** num)) > 0));
    }

    /**
     * Get value of gamepad button (0 or 100)
     * @param num button number (0-15)
     */
    //% weight=80
    //% num.min=0
    //% num.max=15
    //% blockId="getButtonValue" block="get value of button %num|| Released:%minV Pressed:%maxV"
    //% minV.defl=0
    //% maxV.defl=100
    //% compileHiddenArguments=1
    //% expandableArgumentBreaks="2"
    export function button_value(num: ButtonList, minV: number, maxV: number): number {
        return button_is_pressed(num) ? maxV : minV;
    }

    /**
     * Get value of gamepad axis (-100, 100)
     * @param num axis
     * @param minV the lower bound of the value's target range
     * @param maxV the upper bound of the value's target range
     */
    //% weight=70
    //% blockId="getAxisValueRange" block="get value of axis %num|| range (%minV,%maxV)"
    //% num.min=0
    //% num.max=5
    //% minV.defl=-100
    //% maxV.defl=100
    //% compileHiddenArguments=1
    //% expandableArgumentBreaks="2"
    export function axis_value_range(num: AxisList, minV: number, maxV: number): number {
        if (num >= 0 && num < 6) {
            return Math.map(rcv[num] || 0, -100, 100, minV, maxV)
        } else {
            return 0
        }
    }

    /**
     * Get value of gamepad trigger (0, 100)
     * @param num trigger
     * @param minV the lower bound of the value's target range
     * @param maxV the upper bound of the value's target range
     */
    //% weight=75
    //% blockId="getTriggerValueRange" block="get value of trigger %num|| range (%minV,%maxV)"
    //% num.min=4
    //% num.max=5
    //% minV.defl=0
    //% maxV.defl=100
    //% compileHiddenArguments=1
    //% expandableArgumentBreaks="2"
    export function trigger_value_range(num: TriggerList, minV: number, maxV: number): number {
        if (num >= 0 && num < 6) {
            return Math.map(rcv[num] || 0, 0, 100, minV, maxV)
        } else {
            return 0
        }
    }

    export function update() {
        let prev = rcv[6];
        //pins.i2cWriteNumber(0x66, 66, NumberFormat.Int8LE, false)
        rcv[0] = pins.i2cReadNumber(0x66, NumberFormat.Int8LE, true);
        rcv[1] = pins.i2cReadNumber(0x66, NumberFormat.Int8LE, true);
        rcv[2] = pins.i2cReadNumber(0x66, NumberFormat.Int8LE, true);
        rcv[3] = pins.i2cReadNumber(0x66, NumberFormat.Int8LE, true);
        rcv[4] = pins.i2cReadNumber(0x66, NumberFormat.Int8LE, true);
        rcv[5] = pins.i2cReadNumber(0x66, NumberFormat.Int8LE, true);
        rcv[6] = pins.i2cReadNumber(0x66, NumberFormat.UInt16LE, false);

        events.forEach((v, i) => {
            let mask = 2 ** i;
            if ((rcv[6] & mask) > 0 && (prev & mask) == 0) {
                control.raiseEvent(666666 + i, 1)
            }
        });
    }
}
loops.everyInterval(50, i2c_gamepad.update)
