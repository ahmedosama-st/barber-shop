import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';
import { OtpDto } from 'src/auth/dto/otp.dto';
import { RedisService } from 'src/redis/redis.service';
import * as dotenv from 'dotenv';
dotenv.config();
var https = require('follow-redirects').https;
var fs = require('fs');
// 'Authorization': this.apiKey,


@Injectable()
export class TwilioService {
    private readonly baseUrl = 'https://api.infobip.com';
    private apiKey: string = this._configService.get<string>('InfoBip_API_Key');
  
    
    
    constructor(private _redisService: RedisService,private _configService: NestConfigService) {}
    

    async create2FA(phoneNumber: string): Promise<any> {
        var options = { 
            'method': 'POST',
            'hostname': 'y3le21.api.infobip.com',
            'path': '/2fa/2/applications',
            'headers': {
                'Authorization': this.apiKey,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            'maxRedirects': 20
        };

        const req = https.request(options, (res) => {
            let chunks = [];

            res.on("data", (chunk) => {
                chunks.push(chunk);
            });

            res.on("end", () => {
                const body = Buffer.concat(chunks).toString(); // Convert Buffer to string
                const jsonObject = JSON.parse(body); // Parse the JSON string into an object
                console.log(jsonObject);

                this.setUpMessage(jsonObject.applicationId, phoneNumber);
            });

            res.on("error", (error) => {
                console.error(error);
            });
        });


        var postData = JSON.stringify({
            "name": "2fa test application",
            "enabled": true,
            "configuration": {
                "pinAttempts": 10,
                "allowMultiplePinVerifications": true,
                "pinTimeToLive": "15m",
                "verifyPinLimit": "1/3s",
                "sendPinPerApplicationLimit": "100/1d",
                "sendPinPerPhoneNumberLimit": "10/1d"
            }
        });

        req.write(postData);

        req.end();
    }


    async setUpMessage(appId: string, phoneNumber: string) {

        var options = {
            'method': 'POST',
            'hostname': 'y3le21.api.infobip.com',
            'path': `/2fa/2/applications/${appId}/messages`,
            'headers': {
                'Authorization': this.apiKey,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            'maxRedirects': 20
        };

        var req = https.request(options, (res) => {
            var chunks = [];

            res.on("data", (chunk) => {
                chunks.push(chunk);
            });

            res.on("end", (chunk) => {
                const body = Buffer.concat(chunks).toString(); // Convert Buffer to string
                const jsonObject = JSON.parse(body); // Parse the JSON string into an object
                console.log(jsonObject);

                this.sendOtp(jsonObject.applicationId, jsonObject.messageId, phoneNumber);
            });

            res.on("error", (error) => {
                console.error(error);
            });
        });

        var postData = JSON.stringify({
            "pinType": "NUMERIC",
            "messageText": "Your pin is {{pin}}",
            "pinLength": 4,
            "senderId": "ServiceSMS"
        });

        req.write(postData);

        req.end();
    }

    async sendOtp(applicationId: string, messageId: string, phoneNumber: string) {


        var options = {
            'method': 'POST',
            'hostname': 'y3le21.api.infobip.com',
            'path': '/2fa/2/pin',
            'headers': {
                'Authorization': this.apiKey,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            'maxRedirects': 20
        };

        var req = https.request(options, (res) => {
            var chunks = [];

            res.on("data", (chunk) => {
                chunks.push(chunk);
            });

            res.on("end", (chunk) => {
                const body = Buffer.concat(chunks).toString(); // Convert Buffer to string
                const jsonObject = JSON.parse(body); // Parse the JSON string into an object


                this._redisService.setKeyWithExpire(phoneNumber.toString(), jsonObject.pinId, 50000);
                console.log(jsonObject);
            });

            res.on("error", (error) => {
                console.error(error);
            });
        });

        var postData = JSON.stringify({
            "applicationId": applicationId,
            "messageId": messageId,
            "from": "ServiceSMS",
            "to": phoneNumber
        });

        req.write(postData);

        req.end();
    }


    async verifyOtp(otpDto: OtpDto) {
        let phoneNumberWithCountryCode = `${otpDto.countryCode}${otpDto.phoneNumber}`;
        console.log('phoneNumberWithCountryCode: ' + phoneNumberWithCountryCode);
        

     


        const pinCode = await this._redisService.getKey(phoneNumberWithCountryCode);

        console.log('pinCode: ' + pinCode);




        var options = {
            'method': 'POST',
            'hostname': 'y3le21.api.infobip.com',
            'path': `/2fa/2/pin/${pinCode}/verify`,
            'headers': {
                'Authorization': this.apiKey,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            'maxRedirects': 20
        };

        return new Promise((resolve, reject) => {
            const req = https.request(options, (res) => {
                let chunks = [];

                res.on("data", (chunk) => {
                    chunks.push(chunk);
                });

                res.on("end", () => {
                    const body = Buffer.concat(chunks).toString(); // Convert Buffer to string
                    const jsonObject = JSON.parse(body); // Parse the JSON string into an object


                    resolve(jsonObject.verified);  // Resolve the Promise with the body of the response
                });

                res.on("error", (error) => {
                    reject(error);  // Reject the Promise on request error
                });
            });

            req.on('error', (error) => {
                reject(error);  // Also handle errors related to the request itself
            });
            var postData = JSON.stringify({
                "pin": otpDto.otp
            });
            // Write data to request body
            req.write(postData);
            req.end();
        });
    }





}
