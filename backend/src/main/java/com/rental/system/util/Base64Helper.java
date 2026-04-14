package com.rental.system.util;

import java.util.Base64;

public class Base64Helper {
    public static String encode(byte[] data) {
        if (data == null) return null;
        return Base64.getEncoder().encodeToString(data);
    }
}
