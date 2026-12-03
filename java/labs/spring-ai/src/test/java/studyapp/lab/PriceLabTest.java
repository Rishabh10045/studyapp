package studyapp.lab;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class PriceLabTest {
    @Autowired MockMvc mvc;

    @Test
    void extractsVerifiedPriceFromFixture() throws Exception {
        mvc.perform(post("/price").contentType(MediaType.TEXT_PLAIN)
                .content("Running shoes\nPrice: 1299 cents"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.priceCents").value(1299));
    }

    @Test
    void ignoresUnsupportedModelOutput() throws Exception {
        mvc.perform(post("/price").contentType(MediaType.TEXT_PLAIN)
                .content("Running shoes\nPrice: 2999 cents"))
                .andExpect(status().isUnprocessableEntity());
    }

    @Test
    void rejectsAmbiguousPriceAndUnsupportedEvidence() {
        var proposal = new PriceExtractor.Price(1299, "Price: 1299 cents");
        assertThat(PriceExtractor.verify("Price: 1299 cents\nPrice: 999 cents", proposal)).isEmpty();
        assertThat(PriceExtractor.verify("Price: 1299 cents", new PriceExtractor.Price(999, proposal.evidence())))
                .isEmpty();
    }

    @Test
    void countsAbstentionAndUnsupportedPredictionsSeparately() {
        var score = FieldEvaluation.score(List.of(
                new FieldEvaluation.Case(1299, 1299, true),
                new FieldEvaluation.Case(null, null, false),
                new FieldEvaluation.Case(null, 999, false)
        ));
        assertThat(score.exactMatch()).isEqualTo(2.0 / 3.0);
        assertThat(score.unsupported()).isOne();
    }
}
