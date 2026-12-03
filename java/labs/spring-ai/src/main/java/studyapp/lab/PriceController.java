package studyapp.lab;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PriceController {
    private final PriceExtractor extractor;

    public PriceController(PriceExtractor extractor) {
        this.extractor = extractor;
    }

    @PostMapping(path = "/price", consumes = MediaType.TEXT_PLAIN_VALUE)
    ResponseEntity<PriceExtractor.Price> price(@RequestBody String source) {
        return extractor.extract(source)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.unprocessableEntity().build());
    }
}
